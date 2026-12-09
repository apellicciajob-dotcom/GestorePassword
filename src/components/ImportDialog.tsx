import { useEffect, useState } from 'react';
import type { ImportPreview } from '../../core/api';
import { CSV_TEMPLATE_EXAMPLE, CSV_TEMPLATE_HEADERS } from '../../core/csv';
import { api, run } from '../lib/api';
import DialogHead from './DialogHead';
import Icon from './Icon';

const COLUMN_HELP: Record<string, string> = {
  Nome: 'Come vuoi chiamare la voce nell’elenco. Se vuoto si usa il sito dell’URL.',
  URL: 'Indirizzo del sito (facoltativo).',
  Username: 'Nome utente o email (facoltativo).',
  Password: 'Obbligatoria: senza password la riga non viene importata.',
  Note: 'Testo libero (facoltativo).',
};

/** Importazione da CSV o Excel (Chrome, Edge, Firefox, o il nostro modello) con anteprima prima di scrivere nel vault. */
export default function ImportDialog({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [imported, setImported] = useState<number | null>(null);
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

  async function openTemplate() {
    setError('');
    setInfo('');
    const r = await run(api.openCsvTemplate());
    if (r.error !== undefined) return setError(r.error);
    if (r.data.opened)
      setInfo(
        'Modello aperto. Compilalo, salvalo (va bene anche come .xlsx) e poi importalo da qui. Il file temporaneo viene cancellato alla chiusura dell’app.',
      );
    else setError(r.data.message ?? `Apri il file a mano: ${r.data.path}`);
  }

  async function saveReport() {
    setError('');
    setInfo('');
    const r = await run(api.saveImportReport());
    if (r.error !== undefined) return setError(r.error);
    if (r.data)
      setInfo(
        'Report salvato. Aprilo con Excel: ogni riga dice cosa correggere nel file originale.',
      );
  }

  async function confirm() {
    setBusy(true);
    setError('');
    setInfo('');
    const r = await run(api.importCsvConfirm(type));
    setBusy(false);
    if (r.error !== undefined) return setError(r.error);
    setImported(r.data.imported);
    onDone(`Importate ${r.data.imported} voci.`);
  }

  const reportButton = (label: string) =>
    preview &&
    preview.reportRows > 0 && (
      <button
        className="btn"
        onClick={saveReport}
        data-tip="Salva un file con il numero di ogni riga non importata, il motivo e cosa correggere. Non contiene password né note."
      >
        <Icon name="copy" size={16} /> {label}
      </button>
    );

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
        <DialogHead
          id="import-title"
          title={imported === null ? 'Importa da CSV o Excel' : 'Importazione completata'}
          onClose={close}
          disabled={busy}
        />
        {imported !== null && preview ? (
          <>
            <p className="import-result">
              <strong>{imported}</strong> {imported === 1 ? 'voce importata' : 'voci importate'} nel
              vault.
            </p>
            {preview.reportRows > 0 ? (
              <div className="notice">
                <strong>{preview.reportRows}</strong>{' '}
                {preview.reportRows === 1
                  ? 'riga non è stata importata'
                  : 'righe non sono state importate'}{' '}
                ({preview.rejected.length} da correggere, {preview.duplicates} già presenti).
                Scarica il report per sapere quali sono e perché, poi correggi il file originale e
                importalo di nuovo.
              </div>
            ) : (
              <p className="muted">Nessuna riga scartata.</p>
            )}
            {error && <p className="error">{error}</p>}
            {info && <p className="muted">{info}</p>}
            <div className="row end">
              {reportButton('Scarica il report degli errori')}
              <button className="btn primary" onClick={close}>
                Chiudi
              </button>
            </div>
          </>
        ) : !preview ? (
          <>
            <section className="import-main" aria-label="Importa il tuo file">
              <h3>Importa il tuo file</h3>
              <p className="muted">
                Scegli il file esportato da Chrome, Edge o Firefox, oppure il modello compilato (CSV
                o Excel .xlsx). Prima di importare vedrai un riepilogo: nulla viene salvato finché
                non confermi.
              </p>
              <button
                className="btn primary big"
                onClick={pick}
                disabled={busy}
                data-tip="Sceglie il file CSV o Excel da importare. Vedrai un riepilogo prima che venga salvato qualcosa."
              >
                <Icon name="plus" size={20} /> Scegli file…
              </button>
              <p className="muted small-text">
                Il file contiene le password in chiaro: dopo l&apos;importazione eliminalo (anche
                dal Cestino) e, se possibile, svuota il cestino di Windows. Su un SSD
                l&apos;eliminazione non è sicura al 100%.
              </p>
            </section>
            {error && <p className="error">{error}</p>}
            {info && <p className="muted">{info}</p>}
            <section
              className="template-box"
              aria-label="Non hai ancora un file? Scarica il modello"
            >
              <h3>Non hai ancora un file? Scarica il modello</h3>
              <p className="muted small-text">
                Una riga per ogni voce, sotto l’intestazione. Apri il file con Excel o il Blocco
                note.
              </p>
              <div className="table-wrap">
                <table className="csv-preview">
                  <thead>
                    <tr>
                      {CSV_TEMPLATE_HEADERS.map((h) => (
                        <th key={h} scope="col" data-tip={COLUMN_HELP[h]}>
                          {h}
                          {h === 'Password' && <span aria-hidden="true"> *</span>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {CSV_TEMPLATE_EXAMPLE.map((c, i) => (
                        <td key={i}>{c}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <ul className="small-text muted template-notes">
                <li>
                  <strong>Password</strong> è obbligatoria: le righe senza password vengono saltate.
                </li>
                <li>
                  Se lasci vuoto <strong>Nome</strong>, si usa il sito ricavato dall’URL.
                </li>
                <li>
                  La riga <strong>ESEMPIO</strong> e le righe che iniziano con <code>#</code>{' '}
                  (istruzioni) vengono ignorate.
                </li>
              </ul>
              <div className="template-actions">
                <button
                  className="btn"
                  onClick={openTemplate}
                  data-tip="Apre subito il modello come file Excel (.xlsx), con le colonne già separate, senza scegliere dove salvarlo. Il file temporaneo si cancella alla chiusura dell’app."
                >
                  Apri modello con Excel
                </button>
                <button
                  className="btn"
                  onClick={template}
                  data-tip="Salva sul PC un file CSV già pronto, con istruzioni e una riga di esempio, da compilare e poi importare"
                >
                  Scarica modello CSV
                </button>
              </div>
            </section>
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
            {preview.reportRows > 0 && (
              <p className="muted small-text">
                Il numero di riga è quello del file (in Excel, il numero a sinistra). Scarica il
                report per avere l&apos;elenco completo con cosa correggere.
              </p>
            )}
            <fieldset className="radio-row">
              <legend className="label-like">Importa come</legend>
              <label data-tip="Ogni riga diventa un normale accesso a un sito: username e password">
                <input
                  type="radio"
                  name="imp-type"
                  checked={type === 'login'}
                  onChange={() => setType('login')}
                />
                Accesso a un sito
              </label>
              <label data-tip="Ogni riga diventa una voce “Credenziali multiple”: poi potrai aggiungere PIN, codice utente e codice seriale">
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
            {info && <p className="muted">{info}</p>}
            <div className="row end">
              {reportButton('Scarica il report degli errori')}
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
