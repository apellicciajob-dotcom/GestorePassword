import { useEffect, useState, type FormEvent } from 'react';
import {
  AUTO_LOCK_MAX,
  AUTO_LOCK_MIN,
  EXPIRY_WARN_MAX,
  EXPIRY_WARN_MIN,
} from '../../core/settings';
import { api, run } from '../lib/api';
import ShortcutField from './ShortcutField';

const PRESETS = [1, 5, 15, 30, 60];

/** Finestra delle impostazioni: per ora solo il blocco automatico per inattività. */
export default function SettingsDialog({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [minutes, setMinutes] = useState<number | null>(null);
  const [warnDays, setWarnDays] = useState<number | null>(null);
  const [shortcut, setShortcut] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    void run(api.getSettings()).then((r) => {
      if (cancelled) return;
      if (r.error !== undefined) setError(r.error);
      else {
        setMinutes(r.data.autoLockMinutes);
        setWarnDays(r.data.expiryWarningDays);
        setShortcut(r.data.lockShortcut);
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

  async function save(e: FormEvent) {
    e.preventDefault();
    if (minutes === null || warnDays === null || shortcut === null) return;
    setBusy(true);
    setError('');
    const r = await run(
      api.setSettings({
        autoLockMinutes: minutes,
        expiryWarningDays: warnDays,
        lockShortcut: shortcut,
      }),
    );
    setBusy(false);
    if (r.error !== undefined) return setError(r.error);
    onSaved(
      `Blocco automatico impostato a ${r.data.autoLockMinutes} ${r.data.autoLockMinutes === 1 ? 'minuto' : 'minuti'}.`,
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
        <h2 id="settings-title">Impostazioni</h2>
        <div className="field">
          <label htmlFor="autolock">Blocco automatico dopo (minuti di inattività)</label>
          <input
            id="autolock"
            type="number"
            min={AUTO_LOCK_MIN}
            max={AUTO_LOCK_MAX}
            step={1}
            value={minutes ?? ''}
            disabled={minutes === null}
            onChange={(e) => setMinutes(e.target.value === '' ? null : Number(e.target.value))}
            autoFocus
          />
        </div>
        <div className="row wrap">
          {PRESETS.map((p) => (
            <button
              type="button"
              key={p}
              className={`btn small ${minutes === p ? 'primary' : ''}`}
              onClick={() => setMinutes(p)}
            >
              {p} min
            </button>
          ))}
        </div>
        <div className="field">
          <label htmlFor="warn-days">Avvisa delle scadenze con anticipo di (giorni)</label>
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
        <p className="muted small-text">
          Valore consentito: da {AUTO_LOCK_MIN} a {AUTO_LOCK_MAX} minuti (predefinito 5). Il vault
          si blocca anche quando blocchi Windows o il PC va in sospensione. Al blocco vengono
          azzerate le chiavi e svuotati gli appunti.
        </p>
        {error && <p className="error">{error}</p>}
        <div className="row end">
          <button type="button" className="btn ghost" onClick={onClose}>
            Annulla
          </button>
          <button
            className="btn primary"
            disabled={busy || minutes === null || warnDays === null || shortcut === null}
          >
            Salva
          </button>
        </div>
      </form>
    </div>
  );
}
