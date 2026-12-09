import { useState } from 'react';
import type { EntryFull } from '../../core/api';

function safeHref(url: string): string | null {
  try {
    const u = new URL(url.includes('://') ? url : `https://${url}`);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

/** Dettaglio di una voce. Testo selezionabile; copia rapida di username e password dal main. */
export default function EntryDetail({
  entry,
  onCopy,
  onEdit,
  onDelete,
}: {
  entry: EntryFull;
  onCopy: (field: 'username' | 'password') => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [reveal, setReveal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const href = entry.url ? safeHref(entry.url) : null;

  return (
    <div className="detail">
      <header className="detail-head">
        <span className="avatar big" aria-hidden="true">
          {entry.name.trim().charAt(0).toUpperCase()}
        </span>
        <div>
          <h2>{entry.name}</h2>
          {entry.url &&
            (href ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {entry.url}
              </a>
            ) : (
              <span className="muted">{entry.url}</span>
            ))}
        </div>
      </header>

      <div className="kv">
        <span className="k">Username</span>
        <span className="v selectable">{entry.username || '—'}</span>
        <button className="btn small" onClick={() => onCopy('username')} disabled={!entry.username}>
          Copia
        </button>
      </div>
      <div className="kv">
        <span className="k">Password</span>
        <span className="v selectable mono">{reveal ? entry.password : '••••••••••••'}</span>
        <span className="btn-pair">
          <button className="btn ghost small" onClick={() => setReveal((r) => !r)}>
            {reveal ? 'Nascondi' : 'Mostra'}
          </button>
          <button className="btn small" onClick={() => onCopy('password')}>
            Copia
          </button>
        </span>
      </div>
      {entry.notes && (
        <div className="kv block">
          <span className="k">Note</span>
          <p className="v selectable notes">{entry.notes}</p>
        </div>
      )}
      <p className="muted small-text">
        Aggiornata il {new Date(entry.updatedAt).toLocaleString('it-IT')}
      </p>

      <div className="row end">
        {confirmDelete ? (
          <>
            <span className="error">Eliminare definitivamente questa voce?</span>
            <button className="btn ghost" onClick={() => setConfirmDelete(false)}>
              No
            </button>
            <button className="btn danger" onClick={onDelete}>
              Sì, elimina
            </button>
          </>
        ) : (
          <>
            <button className="btn ghost danger-text" onClick={() => setConfirmDelete(true)}>
              Elimina
            </button>
            <button className="btn" onClick={onEdit}>
              Modifica
            </button>
          </>
        )}
      </div>
    </div>
  );
}
