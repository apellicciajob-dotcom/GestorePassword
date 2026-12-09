import { useState } from 'react';
import type { TrashSummary } from '../../core/api';
import { typeDef } from '../../core/vault/types';
import EntryIcon from './EntryIcon';

const DAY = 86_400_000;

/** Voci eliminate: recuperabili per 30 giorni, poi cancellate definitivamente. */
export default function TrashList({
  items,
  onRestore,
  onPurge,
  onEmpty,
  onBack,
}: {
  items: TrashSummary[];
  onRestore: (id: string) => void;
  onPurge: (id: string) => void;
  onEmpty: () => void;
  onBack: () => void;
}) {
  const [now] = useState(() => Date.now());
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  return (
    <>
      <div className="trash-tools">
        <button className="btn small" onClick={onBack}>
          ← Voci
        </button>
        <strong>Cestino</strong>
        <span className="spacer" />
        {confirmEmpty ? (
          <>
            <button className="btn small ghost" onClick={() => setConfirmEmpty(false)}>
              No
            </button>
            <button className="btn small danger" onClick={onEmpty}>
              Elimina tutto
            </button>
          </>
        ) : (
          <button
            className="btn small ghost danger-text"
            onClick={() => setConfirmEmpty(true)}
            disabled={items.length === 0}
          >
            Svuota
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="muted pad">Il cestino è vuoto. Le voci eliminate restano qui 30 giorni.</p>
      ) : (
        <ul className="entry-list" aria-label="Cestino">
          {items.map((t) => {
            const days = Math.max(0, Math.ceil((t.purgeAt - now) / DAY));
            return (
              <li key={t.id} className="trash-item">
                <EntryIcon entry={t} />
                <span className="entry-text">
                  <strong>{t.name}</strong>
                  <small>
                    {typeDef(t.type).label} · eliminata definitivamente tra {days}{' '}
                    {days === 1 ? 'giorno' : 'giorni'}
                  </small>
                </span>
                {confirmId === t.id ? (
                  <>
                    <button className="btn small ghost" onClick={() => setConfirmId(null)}>
                      No
                    </button>
                    <button className="btn small danger" onClick={() => onPurge(t.id)}>
                      Elimina
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn small" onClick={() => onRestore(t.id)}>
                      Ripristina
                    </button>
                    <button
                      className="btn small ghost danger-text"
                      onClick={() => setConfirmId(t.id)}
                      aria-label={`Elimina definitivamente ${t.name}`}
                    >
                      Elimina
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
