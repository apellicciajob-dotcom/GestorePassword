import { useEffect, useState } from 'react';
import type { ImportPreview } from '../../core/api';
import { api, run } from '../lib/api';

/** Importazione da CSV (Chrome, Edge, Firefox) con anteprima prima di scrivere nel vault. */
export default function ImportDialog({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [type, setType] = useState<'login' | 'credenziali_multiple'>('login');

  const close = () => {
    void api.importCsvCancel();
    onClose();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pick() {
    setBusy(true);
    setError('');
    setInfo('');
    const r = await run(api.importCsvPick());
    setBusy(false);
    if (r.error !== undefined) return setError(r.error);
    if (r.data) setPreview(r.data);
  }

  async function template() {
    setError('');
    const r = await run(api.saveCsvTemplate());
    if (r.error !== undefined) return setError(r.error);
    if (r.data) setInfo('Modello salvato. Compilalo (una riga per voce) e importalo da qui.');
  }

  async function confirm() {
    setBusy(true);
    const r = await run(api.importCsvConfirm(type));
    setBusy(false);
    if (r.error !== undefined) return setError(r.error);
    onDone(`Importate ${r.data.imported} voci.`);
    onClose();
  }

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        className="card dialog wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-title"
      >
        <h2 id="import-title">Importa da CSV</h2>
        {!preview ? (
          <>
            <p>
              Scegli il file esportato da Chrome, Edge o Firefox (o compilato con il nostro
              modello). Prima di importare vedrai un riepilogo: nulla viene salvato finché non
              confermi.
            </p>
            <p className="muted small-text">
              Il file contiene le password in chiaro: dopo l&apos;importazione eliminalo (anche dal
              Cestino) e, se possibile, svuota il cestino di Windows. Su un SSD l&apos;eliminazione
              non è sicura al 100%.
            </p>
            {error && <p className="error">{error}</p>}
            {info && <p className="muted">{info}</p>}
            <div className="row end">
              <button className="btn ghost" onClick={template}>
                Scarica modello CSV
              </button>
              <button className="btn ghost" onClick={close}>
                Chiudi
              </button>
              <button className="btn primary" onClick={pick} disabled={busy}>
                Scegli file…
              </button>
            </div>
          </>
        ) : (
          <>
            <p>
              <strong>{preview.fileName}</strong>: {preview.total} righe lette.
            </p>
            <ul>
              <li>
                <strong>{preview.toImport}</strong> da importare
              </li>
              <li>{preview.duplicates} già presenti (stesso sito, username e password): saltate</li>
              <li>{preview.rejected.length} non importabili</li>
            </ul>
            {preview.rejected.length > 0 && (
              <ul className="rejected-list" aria-label="Righe non importabili">
                {preview.rejected.map((r) => (
                  <li key={r.line}>
                    riga {r.line}: {r.reason}
                  </li>
                ))}
              </ul>
            )}
            <fieldset className="radio-row">
              <legend className="label-like">Importa come</legend>
              <label>
                <input
                  type="radio"
                  name="imp-type"
                  checked={type === 'login'}
                  onChange={() => setType('login')}
                />
                Accesso a un sito
              </label>
              <label>
                <input
                  type="radio"
                  name="imp-type"
                  checked={type === 'credenziali_multiple'}
                  onChange={() => setType('credenziali_multiple')}
                />
                Credenziali multiple (PIN e codici si aggiungono dopo)
              </label>
            </fieldset>
            {error && <p className="error">{error}</p>}
            <div className="row end">
              <button className="btn ghost" onClick={close} disabled={busy}>
                Annulla
              </button>
              <button
                className="btn primary"
                onClick={confirm}
                disabled={busy || preview.toImport === 0}
              >
                Importa {preview.toImport} voci
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
