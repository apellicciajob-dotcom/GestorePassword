import type { EntrySummary } from '../../core/api';

export default function EntryList({
  entries,
  selectedId,
  onSelect,
  total,
}: {
  entries: EntrySummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  total: number;
}) {
  if (entries.length === 0) {
    return (
      <p className="muted pad">
        {total === 0 ? 'Nessuna voce salvata. Aggiungi la prima!' : 'Nessun risultato.'}
      </p>
    );
  }
  return (
    <ul className="entry-list" aria-label="Siti salvati">
      {entries.map((e) => (
        <li key={e.id}>
          <button
            className={`entry ${e.id === selectedId ? 'selected' : ''}`}
            onClick={() => onSelect(e.id)}
          >
            <span className="avatar" aria-hidden="true">
              {e.name.trim().charAt(0).toUpperCase()}
            </span>
            <span className="entry-text">
              <strong>{e.name}</strong>
              <small>{e.username || '—'}</small>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
