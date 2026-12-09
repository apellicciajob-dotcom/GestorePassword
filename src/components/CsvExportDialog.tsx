import { useEffect, useState, type FormEvent } from 'react';
import { api, run } from '../lib/api';
import DialogHead from './DialogHead';
import PasswordField from './PasswordField';

/** Esportazione IN CHIARO: avviso esplicito, conferma consapevole e master password prima di scrivere il file. */
export default function CsvExportDialog({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: (m: string) => void;
}) {
  const [pw, setPw] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, busy]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await run(api.exportPlainCsv(pw));
    setBusy(false);
    setPw('');
    if (r.error !== undefined) return setError(r.error);
    if (!r.data.saved) return; // annullato nella finestra di salvataggio: si può riprovare
    onDone(`Esportate ${r.data.count} voci in chiaro. Cancella il file appena non ti serve più.`);
    onClose();
  }

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <form
        className="card dialog wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="csvx-title"
        onSubmit={submit}
      >
        <DialogHead
          id="csvx-title"
          title="Esporta in CSV (in chiaro)"
          onClose={onClose}
          disabled={busy}
        />
        <div className="notice danger-notice" role="alert">
          <strong>Attenzione: il file NON sarà cifrato.</strong> Conterrà tutte le tue password in
          chiaro, leggibili da chiunque abbia il file (o lo trovi nel cestino, in un backup del PC,
          su un NAS…). Usalo solo per stampare o per passare a un altro gestore, e cancellalo subito
          dopo (anche dal Cestino di Windows).
        </div>
        <p className="muted small-text">
          Colonne: Nome; URL; Username; Password; Note, separate da punto e virgola (si apre già a
          colonne in Excel). Gli altri tipi di voce (PIN, chiavi API, note sicure, credenziali
          multiple) vengono ricondotti a queste colonne: ciò che non ha una colonna propria finisce
          in Note. Il cestino non è incluso. Le celle che iniziano con = + - @ hanno un apostrofo
          davanti, perché Excel non le scambi per formule.
        </p>
        <PasswordField
          id="csvx-pw"
          label="Reinserisci la master password"
          tip="Per sicurezza la chiediamo di nuovo anche se il vault è già aperto."
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          autoFocus
        />
        <label
          className="check"
          data-tip="Conferma di aver capito che il file conterrà le password leggibili da chiunque"
        >
          <input
            type="checkbox"
            checked={understood}
            onChange={(e) => setUnderstood(e.target.checked)}
          />
          Ho capito: il file conterrà le mie password in chiaro
        </label>
        {error && <p className="error">{error}</p>}
        <div className="row end">
          <button type="button" className="btn ghost" onClick={onClose} disabled={busy}>
            Annulla
          </button>
          <button
            className="btn danger"
            disabled={busy || pw === '' || !understood}
            data-tip={
              understood
                ? 'Scegli dove salvare il file CSV in chiaro'
                : 'Spunta prima la casella per confermare di aver capito'
            }
          >
            {busy ? 'Esportazione…' : 'Scegli dove salvare…'}
          </button>
        </div>
      </form>
    </div>
  );
}
