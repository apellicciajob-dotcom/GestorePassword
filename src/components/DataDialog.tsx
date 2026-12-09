import { useEffect } from 'react';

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
        <h2 id="data-title">Dati</h2>
        <div className="type-grid">
          <button className="type-card" onClick={() => onChoose('export')}>
            <strong>Esporta backup cifrato</strong>
            <small>
              Salva una copia del vault (.vpbackup) dove vuoi, anche sul NAS. Chiede la master
              password.
            </small>
          </button>
          <button className="type-card" onClick={() => onChoose('restore')}>
            <strong>Ripristina da backup</strong>
            <small>
              Unisci o sostituisci con il contenuto di un file .vpbackup. Il vault attuale resta
              intatto finché non confermi.
            </small>
          </button>
          <button className="type-card" onClick={() => onChoose('audit')}>
            <strong>Audit delle password</strong>
            <small>Segnala password riutilizzate, deboli o vecchie. Solo segnalazione.</small>
          </button>
          <button className="type-card" onClick={() => onChoose('import')}>
            <strong>Importa da CSV</strong>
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
