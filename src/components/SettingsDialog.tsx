import { useEffect, useState, type FormEvent } from 'react';
import { AUTO_LOCK_OPTIONS, EXPIRY_WARN_MAX, EXPIRY_WARN_MIN } from '../../core/settings';
import { api, run } from '../lib/api';
import DialogHead from './DialogHead';
import Info from './Info';
import ShortcutField from './ShortcutField';

const LABELS: Record<number, string> = {
  30: '30 secondi',
  60: '1 minuto',
  120: '2 minuti',
  300: '5 minuti',
  0: 'Mai (solo blocco manuale)',
};

/** Finestra delle impostazioni: per ora solo il blocco automatico per inattività. */
export default function SettingsDialog({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [seconds, setSeconds] = useState<number | null>(null);
  const [onMinimize, setOnMinimize] = useState(false);
  const [warnDays, setWarnDays] = useState<number | null>(null);
  const [shortcut, setShortcut] = useState<string | null>(null);
  const [backupDir, setBackupDir] = useState<string | null>(null);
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
        ? 'Cartella dei backup: Download di Windows.'
        : 'Cartella predefinita per i backup salvata.',
    );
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
        ? 'Blocco automatico disattivato.'
        : `Blocco automatico dopo ${LABELS[r.data.autoLockSeconds]}.`,
    );
    onClose();
  }

  return (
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
          title="Impostazioni"
          subtitle="Sicurezza e promemoria. Le modifiche valgono dopo aver premuto Salva."
          onClose={onClose}
        />
        <div className="field">
          <label htmlFor="autolock">
            Blocco automatico dopo inattività
            <Info text="Se non tocchi mouse o tastiera per questo tempo, il vault si blocca da solo e per rientrare serve di nuovo la master password." />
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
                {LABELS[o]}
              </option>
            ))}
          </select>
        </div>
        <label
          className="check compact"
          data-tip="Quando riduci la finestra a icona il vault si blocca subito, senza aspettare il tempo di inattività"
        >
          <input
            type="checkbox"
            checked={onMinimize}
            onChange={(e) => setOnMinimize(e.target.checked)}
          />
          Blocca immediatamente alla minimizzazione
        </label>
        <div className="field">
          <label htmlFor="warn-days">
            Avvisa delle scadenze con anticipo di (giorni)
            <Info text="Per le voci con una data di scadenza (carte, chiavi, firme digitali) compare un promemoria in cima all’elenco con questo anticipo." />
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
              Cartella predefinita per i backup
              <Info text="Quando esporti un backup, la finestra di salvataggio si apre direttamente qui, con il nome del file già pronto. Se non scegli nulla si usa la cartella Download di Windows." />
            </label>
            <div className="input-group">
              <input
                id="backup-dir"
                readOnly
                value={backupDir === '' ? 'Download di Windows (predefinita)' : backupDir}
                title={backupDir}
              />
              <button
                type="button"
                className="btn small"
                data-tip="Scegli la cartella (anche su un altro disco o sul NAS) in cui salvare di solito i backup"
                onClick={async () => {
                  const r = await run(api.pickBackupFolder());
                  if (r.error !== undefined) setError(r.error);
                  else if (r.data) await rememberBackupDir(r.data);
                }}
              >
                Scegli…
              </button>
              <button
                type="button"
                className="btn ghost small"
                disabled={backupDir === ''}
                data-tip="Torna alla cartella Download di Windows"
                onClick={() => void rememberBackupDir('')}
              >
                Predefinita
              </button>
            </div>
          </div>
        )}
        <p className="muted small-text">
          Il timer di inattività continua anche con la finestra minimizzata (predefinito 5 minuti).
          Il vault si blocca anche quando blocchi Windows o il PC va in sospensione. Al blocco
          vengono azzerate le chiavi e svuotati gli appunti.
        </p>
        {error && <p className="error">{error}</p>}
        <div className="row end">
          <button
            type="button"
            className="btn ghost"
            onClick={onClose}
            data-tip="Chiude le impostazioni senza salvare"
          >
            Annulla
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
            data-tip="Applica e salva le impostazioni"
          >
            Salva
          </button>
        </div>
      </form>
    </div>
  );
}
