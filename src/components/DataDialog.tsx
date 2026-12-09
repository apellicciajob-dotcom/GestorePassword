import { useEffect } from 'react';
import DialogHead from './DialogHead';
import Icon from './Icon';

export type DataAction = 'import' | 'export' | 'restore' | 'audit';

/** Menu "Dati": importazione, backup cifrato e ripristino. */
export default function DataDialog({
  onChoose,
  onClose,
}: {
  onChoose: (a: DataAction) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="card dialog wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-title"
      >
        <DialogHead
          id="data-title"
          title="Dati"
          subtitle="Backup, ripristino, controllo delle password e importazione."
          onClose={onClose}
        />
        <div className="type-grid">
          <button
            className="type-card"
            onClick={() => onChoose('export')}
            data-tip="Crea un file di backup protetto dalla master password: conservalo in un posto sicuro (NAS, chiavetta)"
          >
            <strong>
              <Icon name="data" /> Esporta backup cifrato
            </strong>
            <small>
              Salva una copia del vault (.vpbackup) dove vuoi, anche sul NAS. Chiede la master
              password.
            </small>
          </button>
          <button
            className="type-card"
            onClick={() => onChoose('restore')}
            data-tip="Recupera le voci da un file .vpbackup: puoi unirle a quelle attuali o sostituire tutto"
          >
            <strong>
              <Icon name="back" /> Ripristina da backup
            </strong>
            <small>
              Unisci o sostituisci con il contenuto di un file .vpbackup. Il vault attuale resta
              intatto finché non confermi.
            </small>
          </button>
          <button
            className="type-card"
            onClick={() => onChoose('audit')}
            data-tip="Controlla il vault e ti dice quali password sono deboli, riutilizzate o vecchie. Non cambia nulla da solo."
          >
            <strong>
              <Icon name="shield" /> Audit delle password
            </strong>
            <small>Segnala password riutilizzate, deboli o vecchie. Solo segnalazione.</small>
          </button>
          <button
            className="type-card"
            onClick={() => onChoose('import')}
            data-tip="Porta nel vault le password salvate in Chrome, Edge o Firefox (file CSV), oppure un elenco compilato col nostro modello"
          >
            <strong>
              <Icon name="plus" /> Importa da CSV
            </strong>
            <small>Da Chrome, Edge o Firefox, o dal nostro modello.</small>
          </button>
        </div>
        <div className="row end">
          <button className="btn ghost" onClick={onClose}>
            Chiudi
          </button>
        </div>
      </div>
    </div>
  );
}
