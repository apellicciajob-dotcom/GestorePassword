import { useState } from 'react';
import type { EntryView } from '../../core/api';
import { typeDef } from '../../core/vault/types';
import EntryIcon from './EntryIcon';
import { api, run } from '../lib/api';

function safeHref(url: string): string | null {
  try {
    const u = new URL(url.includes('://') ? url : `https://${url}`);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

/** Una riga del dettaglio. I valori sensibili arrivano mascherati; "Mostra" li chiede al main. */
function FieldRow({
  entry,
  fieldKey,
  label,
  display,
  secret,
  multiline,
  isUrl,
  onCopy,
  onError,
}: {
  entry: EntryView;
  fieldKey: string;
  label: string;
  display: string;
  secret: boolean;
  multiline: boolean;
  isUrl: boolean;
  onCopy: (key: string, label: string) => void;
  onError: (m: string) => void;
}) {
  const [revealed, setRevealed] = useState<string | null>(null);
  async function toggle() {
    if (revealed !== null) return setRevealed(null);
    const r = await run(api.revealField(entry.id, fieldKey));
    if (r.error !== undefined) return onError(r.error);
    setRevealed(r.data);
  }
  const shown = revealed ?? display;
  const href = isUrl ? safeHref(display) : null;
  return (
    <div className={`kv ${multiline ? 'block' : ''}`}>
      <span className="k">{label}</span>
      {href ? (
        <a className="v selectable" href={href} target="_blank" rel="noopener noreferrer">
          {display}
        </a>
      ) : (
        <span className={`v selectable ${secret ? 'mono' : ''} ${multiline ? 'notes' : ''}`}>
          {shown}
        </span>
      )}
      <span className="btn-pair">
        {secret && (
          <button className="btn ghost small" onClick={toggle}>
            {revealed !== null ? 'Nascondi' : 'Mostra'}
          </button>
        )}
        {(secret || fieldKey === 'username' || fieldKey === 'codice_utente') && (
          <button className="btn small" onClick={() => onCopy(fieldKey, label)}>
            Copia
          </button>
        )}
      </span>
    </div>
  );
}

/** Dettaglio di una voce: un blocco per ogni campo compilato, ciascuno con il proprio "Copia". */
export default function EntryDetail({
  entry,
  onCopy,
  onEdit,
  onDelete,
  onError,
  onConvert,
}: {
  entry: EntryView;
  onCopy: (key: string, label: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  onError: (m: string) => void;
  onConvert: () => void;
}) {
  const def = typeDef(entry.type);
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <div className="detail">
      <header className="detail-head">
        <EntryIcon entry={entry} big />
        <div>
          <h2>{entry.name}</h2>
          <span className="muted">{def.label}</span>
        </div>
      </header>

      {entry.fields.map((f) => {
        const fd = def.fields.find((x) => x.key === f.key)!;
        return (
          <FieldRow
            key={f.key}
            entry={entry}
            fieldKey={f.key}
            label={fd.label}
            display={f.display}
            secret={f.secret}
            multiline={!!fd.multiline}
            isUrl={fd.kind === 'url'}
            onCopy={onCopy}
            onError={onError}
          />
        );
      })}
      <p className="muted small-text">
        Aggiornata il {new Date(entry.updatedAt).toLocaleString('it-IT')}
      </p>

      <div className="row end">
        {confirmDelete ? (
          <>
            <span className="error">Spostare nel cestino? Potrai recuperarla per 30 giorni.</span>
            <button className="btn ghost" onClick={() => setConfirmDelete(false)}>
              No
            </button>
            <button className="btn danger" onClick={onDelete}>
              Sì, sposta
            </button>
          </>
        ) : (
          <>
            {entry.type === 'login' && (
              <button
                className="btn ghost"
                onClick={onConvert}
                title="Aggiungi PIN, codice utente e codice seriale"
              >
                Converti in Credenziali multiple
              </button>
            )}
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
