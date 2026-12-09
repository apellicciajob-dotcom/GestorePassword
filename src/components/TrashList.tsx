import { useState } from 'react';
import type { TrashSummary } from '../../core/api';
import { typeDef } from '../../core/vault/types';
import EntryIcon from './EntryIcon';
import Icon from './Icon';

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
        <button
          className="btn small"
          onClick={onBack}
          data-tip="Esce dal Cestino e torna all’elenco delle voci"
        >
          <Icon name="back" size={14} /> Torna al Vault
        </button>
        <strong data-tip="Le voci eliminate restano qui 30 giorni: puoi ripristinarle, poi spariscono per sempre">
          Cestino
        </strong>
        <span className="spacer" />
        {confirmEmpty ? (
          <>
            <button
              className="btn small ghost"
              onClick={() => setConfirmEmpty(false)}
              data-tip="Annulla: il Cestino resta com’è"
            >
              No
            </button>
            <button
              className="btn small danger"
              onClick={onEmpty}
              data-tip="Elimina per sempre tutte le voci del Cestino. Non si può annullare."
            >
              Elimina tutto
            </button>
          </>
        ) : (
          <button
            className="btn small ghost danger-text"
            onClick={() => setConfirmEmpty(true)}
            disabled={items.length === 0}
            data-tip="Elimina definitivamente tutte le voci del Cestino (ti chiederà conferma)"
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
                    <button
                      className="btn small danger"
                      onClick={() => onPurge(t.id)}
                      data-tip="Conferma: elimina per sempre questa voce"
                    >
                      Elimina
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="btn small"
                      onClick={() => onRestore(t.id)}
                      data-tip="Rimette la voce nell’elenco, com’era prima"
                    >
                      Ripristina
                    </button>
                    <button
                      className="btn small ghost danger-text"
                      onClick={() => setConfirmId(t.id)}
                      data-tip="Elimina questa voce per sempre, senza aspettare i 30 giorni (ti chiederà conferma)"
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
