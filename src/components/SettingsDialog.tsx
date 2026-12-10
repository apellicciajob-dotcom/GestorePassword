import { useEffect, useState, type FormEvent } from 'react';
import { AUTO_LOCK_OPTIONS, EXPIRY_WARN_MAX, EXPIRY_WARN_MIN } from '../../core/settings';
import { api, run } from '../lib/api';
import DialogHead from './DialogHead';
import Info from './Info';
import ShortcutField from './ShortcutField';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, LANGUAGE_NAMES, msg, type LanguageSetting } from '../../core/i18n';
import { applyLanguage } from '../i18n';
import ChangePasswordDialog from './ChangePasswordDialog';

const LABELS: Record<number, string> = {
  30: msg('30 secondi'),
  60: msg('1 minuto'),
  120: msg('2 minuti'),
  300: msg('5 minuti'),
  0: msg('Mai (solo blocco manuale)'),
};

/** Finestra delle impostazioni: per ora solo il blocco automatico per inattività. */
export default function SettingsDialog({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const { t } = useTranslation();
  const [seconds, setSeconds] = useState<number | null>(null);
  const [onMinimize, setOnMinimize] = useState(false);
  const [warnDays, setWarnDays] = useState<number | null>(null);
  const [shortcut, setShortcut] = useState<string | null>(null);
  const [backupDir, setBackupDir] = useState<string | null>(null);
  const [language, setLanguage] = useState<LanguageSetting>('auto');
  const [changingPw, setChangingPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    void run(api.getSettings()).then((r) => {
      if (cancelled) return;
      if (r.error !== undefined) setError(r.error);
      else {
        setSeconds(r.data.autoLockSeconds);
        setOnMinimize(r.data.lockOnMinimize);
        setWarnDays(r.data.expiryWarningDays);
        setShortcut(r.data.lockShortcut);
        setBackupDir(r.data.backupDir);
        setLanguage(r.data.language);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  /** La cartella dei backup si memorizza subito, senza dover premere Salva (altrimenti la scelta si perde). */
  async function rememberBackupDir(dir: string) {
    setError('');
    const r = await run(api.setSettings({ backupDir: dir }));
    if (r.error !== undefined) return setError(r.error);
    setBackupDir(r.data.backupDir);
    onSaved(
      r.data.backupDir === ''
        ? t('Cartella dei backup: Download di Windows.')
        : t('Cartella predefinita per i backup salvata.'),
    );
  }

  /** La lingua si applica subito (e si memorizza), come la cartella dei backup. */
  async function rememberLanguage(next: LanguageSetting) {
    setError('');
    const r = await run(api.setSettings({ language: next }));
    if (r.error !== undefined) return setError(r.error);
    setLanguage(r.data.language);
    const l = await run(api.getLanguage());
    if (l.error === undefined) applyLanguage(l.data.language);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (seconds === null || warnDays === null || shortcut === null || backupDir === null) return;
    setBusy(true);
    setError('');
    const r = await run(
      api.setSettings({
        autoLockSeconds: seconds,
        lockOnMinimize: onMinimize,
        expiryWarningDays: warnDays,
        lockShortcut: shortcut,
        backupDir,
      }),
    );
    setBusy(false);
    if (r.error !== undefined) return setError(r.error);
    onSaved(
      r.data.autoLockSeconds === 0
        ? t('Blocco automatico disattivato.')
        : t('Blocco automatico dopo {{time}}.', { time: t(LABELS[r.data.autoLockSeconds] ?? '') }),
    );
    onClose();
  }

  return (
    <>
      <div
        className="overlay"
        role="presentation"
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      >
        <form
          className="card dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-title"
          onSubmit={save}
        >
          <DialogHead
            id="settings-title"
            title={t('Impostazioni')}
            subtitle={t('Sicurezza e promemoria. Le modifiche valgono dopo aver premuto Salva.')}
            onClose={onClose}
          />
          <div className="field">
            <label htmlFor="language">
              {t('Lingua')}
              <Info
                text={t('La lingua dell’interfaccia. “Automatica” segue la lingua di Windows.')}
              />
            </label>
            <select
              id="language"
              value={language}
              onChange={(e) => void rememberLanguage(e.target.value as LanguageSetting)}
            >
              <option value="auto">{t('Automatica (lingua di Windows)')}</option>
              {LANGUAGES.map((l) => (
                <option key={l} value={l} lang={l}>
                  {LANGUAGE_NAMES[l]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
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
                className="btn ghost small"
                data-tip={t('Apre la finestra per scegliere una nuova master password')}
                onClick={() => setChangingPw(true)}
              >
                {t('Cambia master password…')}
              </button>
            </div>
          </div>
          <div className="field">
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
              value={seconds ?? ''}
              disabled={seconds === null}
              onChange={(e) => setSeconds(Number(e.target.value))}
              autoFocus
            >
              {AUTO_LOCK_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {t(LABELS[o] ?? '')}
                </option>
              ))}
            </select>
          </div>
          <label
            className="check compact"
            data-tip={t(
              'Quando riduci la finestra a icona il vault si blocca subito, senza aspettare il tempo di inattività',
            )}
          >
            <input
              type="checkbox"
              checked={onMinimize}
              onChange={(e) => setOnMinimize(e.target.checked)}
            />
            {t('Blocca immediatamente alla minimizzazione')}
          </label>
          <div className="field">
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
              value={warnDays ?? ''}
              disabled={warnDays === null}
              onChange={(e) => setWarnDays(e.target.value === '' ? null : Number(e.target.value))}
            />
          </div>
          {shortcut !== null && <ShortcutField value={shortcut} onChange={setShortcut} />}
          {backupDir !== null && (
            <div className="field">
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
                  value={backupDir === '' ? t('Download di Windows (predefinita)') : backupDir}
                  title={backupDir}
                />
                <button
                  type="button"
                  className="btn small"
                  data-tip={t(
                    'Scegli la cartella (anche su un altro disco o sul NAS) in cui salvare di solito i backup',
                  )}
                  onClick={async () => {
                    const r = await run(api.pickBackupFolder());
                    if (r.error !== undefined) setError(r.error);
                    else if (r.data) await rememberBackupDir(r.data);
                  }}
                >
                  {t('Scegli…')}
                </button>
                <button
                  type="button"
                  className="btn ghost small"
                  disabled={backupDir === ''}
                  data-tip={t('Torna alla cartella Download di Windows')}
                  onClick={() => void rememberBackupDir('')}
                >
                  {t('Predefinita')}
                </button>
              </div>
            </div>
          )}
          <p className="muted small-text">
            {t(
              'Il timer di inattività continua anche con la finestra minimizzata (predefinito 5 minuti). Il vault si blocca anche quando blocchi Windows o il PC va in sospensione. Al blocco vengono azzerate le chiavi e svuotati gli appunti.',
            )}
          </p>
          {error && <p className="error">{error}</p>}
          <div className="row end">
            <button
              type="button"
              className="btn ghost"
              onClick={onClose}
              data-tip={t('Chiude le impostazioni senza salvare')}
            >
              {t('Annulla')}
            </button>
            <button
              className="btn primary"
              disabled={
                busy ||
                seconds === null ||
                warnDays === null ||
                shortcut === null ||
                backupDir === null
              }
              data-tip={t('Applica e salva le impostazioni')}
            >
              {t('Salva')}
            </button>
          </div>
        </form>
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
