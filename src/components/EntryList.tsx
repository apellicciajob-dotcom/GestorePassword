import type { EntrySummary } from '../../core/api';
import EntryIcon from './EntryIcon';
import { typeDef } from '../../core/vault/types';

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
            data-tip="Clic per vedere i dettagli, copiare username e password o modificare la voce"
          >
            <EntryIcon entry={e} />
            <span className="entry-text">
              <strong>{e.name}</strong>
              <small>
                {typeDef(e.type).label}
                {e.subtitle ? ` · ${e.subtitle}` : ''}
              </small>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
