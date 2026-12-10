import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AUTO_LOCK_OPTIONS,
  EXPIRY_WARN_MAX,
  EXPIRY_WARN_MIN,
  type Settings,
} from '../../core/settings';
import { api, run } from '../lib/api';
import DialogHead from './DialogHead';
import Info from './Info';
import ShortcutField from './ShortcutField';
import ChangePasswordDialog from './ChangePasswordDialog';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, LANGUAGE_NAMES, msg, type LanguageSetting } from '../../core/i18n';
import { applyLanguage } from '../i18n';

const LABELS: Record<number, string> = {
  30: msg('30 secondi'),
  60: msg('1 minuto'),
  120: msg('2 minuti'),
  300: msg('5 minuti'),
  0: msg('Mai (solo blocco manuale)'),
};

function Section({ title, help, children }: { title: string; help: string; children: ReactNode }) {
  return (
    <section className="data-section" aria-label={title}>
      <h3>{title}</h3>
      <p className="muted small-text">{help}</p>
      <div className="settings-grid">{children}</div>
    </section>
  );
}

/**
 * Impostazioni a sezioni (come la schermata Dati). Ogni modifica si salva da sola, subito:
 * non c'è un pulsante Salva da ricordarsi di premere.
 */
export default function SettingsDialog({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const { t } = useTranslation();
  const [s, setS] = useState<Settings | null>(null);
  const [warnText, setWarnText] = useState('');
  const [changingPw, setChangingPw] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const savedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function adopt(next: Settings) {
    setS(next);
    setWarnText(String(next.expiryWarningDays));
  }

  useEffect(() => {
    let cancelled = false;
    void run(api.getSettings()).then((r) => {
      if (cancelled) return;
      if (r.error !== undefined) setError(r.error);
      else adopt(r.data);
    });
    return () => {
      cancelled = true;
      clearTimeout(savedTimer.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !changingPw && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, changingPw]);

  /** Salva subito una o più impostazioni; se il salvataggio fallisce torna ai valori memorizzati. */
  async function apply(patch: Partial<Settings>): Promise<Settings | null> {
    setError('');
    const r = await run(api.setSettings(patch));
    if (r.error !== undefined) {
      setError(r.error);
      const cur = await run(api.getSettings());
      if (cur.error === undefined) adopt(cur.data);
      return null;
    }
    adopt(r.data);
    setSaved(true);
    clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaved(false), 2500);
    return r.data;
  }

  async function chooseLanguage(next: LanguageSetting) {
    const r = await apply({ language: next });
    if (!r) return;
    const l = await run(api.getLanguage());
    if (l.error === undefined) applyLanguage(l.data.language);
  }

  async function chooseAutoLock(seconds: number) {
    const r = await apply({ autoLockSeconds: seconds });
    if (r)
      onSaved(
        r.autoLockSeconds === 0
          ? t('Blocco automatico disattivato.')
          : t('Blocco automatico dopo {{time}}.', { time: t(LABELS[r.autoLockSeconds] ?? '') }),
      );
  }

  async function commitWarnDays() {
    if (!s) return;
    const n = Number(warnText);
    if (
      warnText.trim() === '' ||
      !Number.isInteger(n) ||
      n < EXPIRY_WARN_MIN ||
      n > EXPIRY_WARN_MAX
    ) {
      setWarnText(String(s.expiryWarningDays));
      setError(
        t('I giorni di preavviso devono essere un numero intero tra {{min}} e {{max}}.', {
          min: EXPIRY_WARN_MIN,
          max: EXPIRY_WARN_MAX,
        }),
      );
      return;
    }
    if (n !== s.expiryWarningDays) await apply({ expiryWarningDays: n });
  }

  async function chooseBackupDir(dir: string) {
    const r = await apply({ backupDir: dir });
    if (r)
      onSaved(
        r.backupDir === ''
          ? t('Cartella dei backup: Download di Windows.')
          : t('Cartella predefinita per i backup salvata.'),
      );
  }

  return (
    <>
      <div
        className="overlay"
        role="presentation"
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      >
        <div
          className="card dialog wide"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-title"
        >
          <DialogHead
            id="settings-title"
            title={t('Impostazioni')}
            subtitle={t('Le modifiche si salvano da sole, appena le fai.')}
            onClose={onClose}
          />

          <Section title={t('Generale')} help={t('Lingua e scorciatoia da tastiera.')}>
            <div className="setting-card">
              <label htmlFor="language">
                {t('Lingua')}
                <Info
                  text={t('La lingua dell’interfaccia. “Automatica” segue la lingua di Windows.')}
                />
              </label>
              <select
                id="language"
                value={s?.language ?? 'auto'}
                disabled={!s}
                onChange={(e) => void chooseLanguage(e.target.value as LanguageSetting)}
              >
                <option value="auto">{t('Automatica (lingua di Windows)')}</option>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l} lang={l}>
                    {LANGUAGE_NAMES[l]}
                  </option>
                ))}
              </select>
            </div>
            <div className="setting-card">
              {s && (
                <ShortcutField
                  value={s.lockShortcut}
                  onChange={(v) => void apply({ lockShortcut: v })}
                />
              )}
            </div>
          </Section>

          <Section title={t('Sicurezza')} help={t('Come e quando il vault si chiude.')}>
            <div className="setting-card">
              <label>
                {t('Master password')}
                <Info
                  text={t(
                    'Cambia la password con cui apri il vault. Serve quella attuale; i dati restano intatti.',
                  )}
                />
              </label>
              <div>
                <button
                  type="button"
                  className="btn small"
                  data-tip={t('Apre la finestra per scegliere una nuova master password')}
                  onClick={() => setChangingPw(true)}
                >
                  {t('Cambia master password…')}
                </button>
              </div>
            </div>
            <div className="setting-card">
              <label htmlFor="autolock">
                {t('Blocco automatico dopo inattività')}
                <Info
                  text={t(
                    'Se non tocchi mouse o tastiera per questo tempo, il vault si blocca da solo e per rientrare serve di nuovo la master password.',
                  )}
                />
              </label>
              <select
                id="autolock"
                value={s?.autoLockSeconds ?? ''}
                disabled={!s}
                onChange={(e) => void chooseAutoLock(Number(e.target.value))}
              >
                {AUTO_LOCK_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {t(LABELS[o] ?? '')}
                  </option>
                ))}
              </select>
            </div>
            <div className="setting-card span-2">
              <label
                className="check compact"
                data-tip={t(
                  'Quando riduci la finestra a icona il vault si blocca subito, senza aspettare il tempo di inattività',
                )}
              >
                <input
                  type="checkbox"
                  checked={s?.lockOnMinimize ?? false}
                  disabled={!s}
                  onChange={(e) => void apply({ lockOnMinimize: e.target.checked })}
                />
                {t('Blocca immediatamente alla minimizzazione')}
                <Info
                  text={t(
                    'Il timer di inattività continua anche con la finestra minimizzata (predefinito 5 minuti). Il vault si blocca anche quando blocchi Windows o il PC va in sospensione. Al blocco vengono azzerate le chiavi e svuotati gli appunti.',
                  )}
                />
              </label>
            </div>
          </Section>

          <Section
            title={t('Backup e scadenze')}
            help={t('Dove salvare i backup e quando avvisarti delle scadenze.')}
          >
            <div className="setting-card span-2">
              <label htmlFor="backup-dir">
                {t('Cartella predefinita per i backup')}
                <Info
                  text={t(
                    'Quando esporti un backup, la finestra di salvataggio si apre direttamente qui, con il nome del file già pronto. Se non scegli nulla si usa la cartella Download di Windows.',
                  )}
                />
              </label>
              <div className="input-group">
                <input
                  id="backup-dir"
                  readOnly
                  value={
                    !s || s.backupDir === '' ? t('Download di Windows (predefinita)') : s.backupDir
                  }
                  title={s?.backupDir ?? ''}
                />
                <button
                  type="button"
                  className="btn small"
                  disabled={!s}
                  data-tip={t(
                    'Scegli la cartella (anche su un altro disco o sul NAS) in cui salvare di solito i backup',
                  )}
                  onClick={async () => {
                    const r = await run(api.pickBackupFolder());
                    if (r.error !== undefined) setError(r.error);
                    else if (r.data) await chooseBackupDir(r.data);
                  }}
                >
                  {t('Scegli…')}
                </button>
                <button
                  type="button"
                  className="btn ghost small"
                  disabled={!s || s.backupDir === ''}
                  data-tip={t('Torna alla cartella Download di Windows')}
                  onClick={() => void chooseBackupDir('')}
                >
                  {t('Predefinita')}
                </button>
              </div>
            </div>
            <div className="setting-card">
              <label htmlFor="warn-days">
                {t('Avvisa delle scadenze con anticipo di (giorni)')}
                <Info
                  text={t(
                    'Per le voci con una data di scadenza (carte, chiavi, firme digitali) compare un promemoria in cima all’elenco con questo anticipo.',
                  )}
                />
              </label>
              <input
                id="warn-days"
                type="number"
                min={EXPIRY_WARN_MIN}
                max={EXPIRY_WARN_MAX}
                step={1}
                value={warnText}
                disabled={!s}
                onChange={(e) => setWarnText(e.target.value)}
                onBlur={() => void commitWarnDays()}
                onKeyDown={(e) => e.key === 'Enter' && void commitWarnDays()}
              />
            </div>
          </Section>

          {error && <p className="error">{error}</p>}
          <div className="row end settings-foot">
            <span className={`saved-note ${saved ? 'on' : ''}`} aria-live="polite">
              {saved ? t('Salvato ✓') : ''}
            </span>
            <button type="button" className="btn primary" onClick={onClose}>
              {t('Chiudi')}
            </button>
          </div>
        </div>
      </div>
      {changingPw && (
        <ChangePasswordDialog
          onClose={() => setChangingPw(false)}
          onDone={(m) => {
            onSaved(m);
            onClose();
          }}
        />
      )}
    </>
  );
}
