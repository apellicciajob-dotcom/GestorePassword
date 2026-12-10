import { useEffect, useState } from 'react';
import type { ImportPreview } from '../../core/api';
import { templateExample, templateHeaders } from '../../core/csv';
import { api, run } from '../lib/api';
import DialogHead from './DialogHead';
import Icon from './Icon';
import { useTranslation, Trans } from 'react-i18next';
import { msg } from '../../core/i18n';

/** Aiuto di ogni colonna del modello, nell'ordine delle colonne (nome, URL, username, password, note). */
const COLUMN_HELP = [
  msg('Come vuoi chiamare la voce nell’elenco. Se vuoto si usa il sito dell’URL.'),
  msg('Indirizzo del sito (facoltativo).'),
  msg('Nome utente o email (facoltativo).'),
  msg('Obbligatoria: senza password la riga non viene importata.'),
  msg('Testo libero (facoltativo).'),
];

/** Importazione da CSV o Excel (Chrome, Edge, Firefox, o il nostro modello) con anteprima prima di scrivere nel vault. */
export default function ImportDialog({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const { t } = useTranslation();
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
    if (r.data) setInfo(t('Modello salvato. Compilalo (una riga per voce) e importalo da qui.'));
  }

  async function openTemplate() {
    setError('');
    setInfo('');
    const r = await run(api.openCsvTemplate());
    if (r.error !== undefined) return setError(r.error);
    if (r.data.opened)
      setInfo(
        t(
          'Modello aperto. Compilalo, salvalo (va bene anche come .xlsx) e poi importalo da qui. Il file temporaneo viene cancellato alla chiusura dell’app.',
        ),
      );
    else setError(r.data.message ?? t('Apri il file a mano: {{path}}', { path: r.data.path }));
  }

  async function saveReport() {
    setError('');
    setInfo('');
    const r = await run(api.saveImportReport());
    if (r.error !== undefined) return setError(r.error);
    if (r.data)
      setInfo(
        t('Report salvato. Aprilo con Excel: ogni riga dice cosa correggere nel file originale.'),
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
    onDone(t('Importate {{imported}} voci.', { imported: r.data.imported }));
  }

  const reportButton = (label: string) =>
    preview &&
    preview.reportRows > 0 && (
      <button
        className="btn"
        onClick={saveReport}
        data-tip={t(
          'Salva un file con il numero di ogni riga non importata, il motivo e cosa correggere. Non contiene password né note.',
        )}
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
          title={imported === null ? t('Importa da CSV o Excel') : t('Importazione completata')}
          onClose={close}
          disabled={busy}
        />
        {imported !== null && preview ? (
          <>
            <p className="import-result">
              <Trans
                i18nKey={
                  imported === 1
                    ? '<strong>1</strong> voce importata nel vault.'
                    : '<strong>{{n}}</strong> voci importate nel vault.'
                }
                values={{ n: imported }}
                components={{ strong: <strong /> }}
              />
            </p>
            {preview.reportRows > 0 ? (
              <div className="notice">
                <Trans
                  i18nKey={
                    preview.reportRows === 1
                      ? '<strong>1</strong> riga non è stata importata ({{fix}} da correggere, {{dup}} già presenti). Scarica il report per sapere quali sono e perché, poi correggi il file originale e importalo di nuovo.'
                      : '<strong>{{n}}</strong> righe non sono state importate ({{fix}} da correggere, {{dup}} già presenti). Scarica il report per sapere quali sono e perché, poi correggi il file originale e importalo di nuovo.'
                  }
                  values={{
                    n: preview.reportRows,
                    fix: preview.rejected.length,
                    dup: preview.duplicates,
                  }}
                  components={{ strong: <strong /> }}
                />
              </div>
            ) : (
              <p className="muted">{t('Nessuna riga scartata.')}</p>
            )}
            {error && <p className="error">{error}</p>}
            {info && <p className="muted">{info}</p>}
            <div className="row end">
              {reportButton(t('Scarica il report degli errori'))}
              <button className="btn primary" onClick={close}>
                {t('Chiudi')}
              </button>
            </div>
          </>
        ) : !preview ? (
          <>
            <section className="import-main" aria-label={t('Importa il tuo file')}>
              <h3>{t('Importa il tuo file')}</h3>
              <p className="muted">
                {t(
                  'Scegli il file esportato da Chrome, Edge o Firefox, oppure il modello compilato (CSV o Excel .xlsx). Prima di importare vedrai un riepilogo: nulla viene salvato finché non confermi.',
                )}
              </p>
              <button
                className="btn primary big"
                onClick={pick}
                disabled={busy}
                data-tip={t(
                  'Sceglie il file CSV o Excel da importare. Vedrai un riepilogo prima che venga salvato qualcosa.',
                )}
              >
                <Icon name="plus" size={20} /> {t('Scegli file…')}
              </button>
              <p className="muted small-text">
                {t(
                  "Il file contiene le password in chiaro: dopo l'importazione eliminalo (anche dal Cestino) e, se possibile, svuota il cestino di Windows. Su un SSD l'eliminazione non è sicura al 100%.",
                )}
              </p>
            </section>
            {error && <p className="error">{error}</p>}
            {info && <p className="muted">{info}</p>}
            <section
              className="template-box"
              aria-label={t('Non hai ancora un file? Scarica il modello')}
            >
              <h3>{t('Non hai ancora un file? Scarica il modello')}</h3>
              <p className="muted small-text">
                {t(
                  'Una riga per ogni voce, sotto l’intestazione. Apri il file con Excel o il Blocco note.',
                )}
              </p>
              <div className="table-wrap">
                <table className="csv-preview">
                  <thead>
                    <tr>
                      {templateHeaders().map((h, i) => (
                        <th key={h} scope="col" data-tip={t(COLUMN_HELP[i] ?? '')}>
                          {h}
                          {i === 3 && <span aria-hidden="true"> *</span>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {templateExample().map((c, i) => (
                        <td key={i}>{c}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <ul className="small-text muted template-notes">
                <li>
                  <Trans
                    i18nKey={
                      '<strong>Password</strong> è obbligatoria: le righe senza password vengono saltate.'
                    }
                    defaults={
                      '<strong>Password</strong> è obbligatoria: le righe senza password vengono saltate.'
                    }
                    components={{ strong: <strong /> }}
                  />
                </li>
                <li>
                  <Trans
                    i18nKey={
                      'Se lasci vuoto <strong>Nome</strong>, si usa il sito ricavato dall’URL.'
                    }
                    defaults={
                      'Se lasci vuoto <strong>Nome</strong>, si usa il sito ricavato dall’URL.'
                    }
                    components={{ strong: <strong /> }}
                  />
                </li>
                <li>
                  <Trans
                    i18nKey={
                      'La riga <strong>ESEMPIO</strong> e le righe che iniziano con <code>#</code> (istruzioni) vengono ignorate.'
                    }
                    defaults={
                      'La riga <strong>ESEMPIO</strong> e le righe che iniziano con <code>#</code> (istruzioni) vengono ignorate.'
                    }
                    components={{ strong: <strong />, code: <code /> }}
                  />
                </li>
              </ul>
              <div className="template-actions">
                <button
                  className="btn"
                  onClick={openTemplate}
                  data-tip={t(
                    'Apre subito il modello come file Excel (.xlsx), con le colonne già separate, senza scegliere dove salvarlo. Il file temporaneo si cancella alla chiusura dell’app.',
                  )}
                >
                  {t('Apri modello con Excel')}
                </button>
                <button
                  className="btn"
                  onClick={template}
                  data-tip={t(
                    'Salva sul PC un file CSV già pronto, con istruzioni e una riga di esempio, da compilare e poi importare',
                  )}
                >
                  {t('Scarica modello CSV')}
                </button>
              </div>
            </section>
          </>
        ) : (
          <>
            <p>
              <Trans
                i18nKey="<strong>{{file}}</strong>: {{n}} righe lette."
                values={{ file: preview.fileName, n: preview.total }}
                components={{ strong: <strong /> }}
              />
            </p>
            <ul>
              <li>
                <Trans
                  i18nKey="<strong>{{n}}</strong> da importare"
                  values={{ n: preview.toImport }}
                  components={{ strong: <strong /> }}
                />
              </li>
              <li>
                <Trans
                  i18nKey={
                    '{{duplicates}} già presenti (stesso sito, username e password): saltate'
                  }
                  defaults={
                    '{{duplicates}} già presenti (stesso sito, username e password): saltate'
                  }
                  values={{ duplicates: preview.duplicates }}
                />
              </li>
              <li>
                <Trans
                  i18nKey={'{{length}} non importabili'}
                  defaults={'{{length}} non importabili'}
                  values={{ length: preview.rejected.length }}
                />
              </li>
            </ul>
            {preview.rejected.length > 0 && (
              <ul className="rejected-list" aria-label={t('Righe non importabili')}>
                {preview.rejected.map((r) => (
                  <li key={r.line}>
                    <Trans
                      i18nKey={'riga {{line}}: {{reason}}'}
                      defaults={'riga {{line}}: {{reason}}'}
                      values={{ line: r.line, reason: r.reason }}
                    />
                  </li>
                ))}
              </ul>
            )}
            {preview.reportRows > 0 && (
              <p className="muted small-text">
                {t(
                  "Il numero di riga è quello del file (in Excel, il numero a sinistra). Scarica il report per avere l'elenco completo con cosa correggere.",
                )}
              </p>
            )}
            <fieldset className="radio-row">
              <legend className="label-like">{t('Importa come')}</legend>
              <label
                data-tip={t('Ogni riga diventa un normale accesso a un sito: username e password')}
              >
                <input
                  type="radio"
                  name="imp-type"
                  checked={type === 'login'}
                  onChange={() => setType('login')}
                />
                {t('Accesso a un sito')}
              </label>
              <label
                data-tip={t(
                  'Ogni riga diventa una voce “Credenziali multiple”: poi potrai aggiungere PIN, codice utente e codice seriale',
                )}
              >
                <input
                  type="radio"
                  name="imp-type"
                  checked={type === 'credenziali_multiple'}
                  onChange={() => setType('credenziali_multiple')}
                />
                {t('Credenziali multiple (PIN e codici si aggiungono dopo)')}
              </label>
            </fieldset>
            {error && <p className="error">{error}</p>}
            {info && <p className="muted">{info}</p>}
            <div className="row end">
              {reportButton(t('Scarica il report degli errori'))}
              <button className="btn ghost" onClick={close} disabled={busy}>
                {t('Annulla')}
              </button>
              <button
                className="btn primary"
                onClick={confirm}
                disabled={busy || preview.toImport === 0}
              >
                {preview.toImport === 1
                  ? t('Importa 1 voce')
                  : t('Importa {{n}} voci', { n: preview.toImport })}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
