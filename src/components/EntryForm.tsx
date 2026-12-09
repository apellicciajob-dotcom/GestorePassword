import { useState, type FormEvent } from 'react';
import type { EntryFull, EntryInput } from '../../core/api';
import PasswordField from './PasswordField';

/** Form di aggiunta/modifica. Il copia-incolla funziona in tutti i campi. */
export default function EntryForm({
  initial,
  busy,
  error,
  onSubmit,
  onCancel,
  suggested,
}: {
  initial?: EntryFull;
  busy: boolean;
  error: string;
  onSubmit: (input: EntryInput) => void;
  onCancel: () => void;
  /** Password proposta dal generatore: `id` cambia a ogni "Usa questa". */
  suggested?: { value: string; id: number };
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [username, setUsername] = useState(initial?.username ?? '');
  const [password, setPassword] = useState(initial?.password ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  // Applica la password del generatore quando arriva una nuova proposta (aggiornamento durante il render).
  const [seenSuggestion, setSeenSuggestion] = useState(suggested?.id ?? 0);
  if (suggested && suggested.id !== seenSuggestion) {
    setSeenSuggestion(suggested.id);
    setPassword(suggested.value);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    onSubmit({ name, url, username, password, notes });
  }

  return (
    <form className="detail" onSubmit={submit}>
      <h2>{initial ? 'Modifica voce' : 'Nuova voce'}</h2>
      <div className="field">
        <label htmlFor="f-name">Nome del sito *</label>
        <input
          id="f-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          maxLength={200}
        />
      </div>
      <div className="field">
        <label htmlFor="f-url">URL (facoltativo)</label>
        <input
          id="f-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://…"
          maxLength={2000}
        />
      </div>
      <div className="field">
        <label htmlFor="f-user">Username</label>
        <input
          id="f-user"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="off"
          maxLength={500}
        />
      </div>
      <PasswordField
        id="f-pass"
        label="Password *"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        maxLength={1000}
      />
      <div className="field">
        <label htmlFor="f-notes">Note (facoltative)</label>
        <textarea
          id="f-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          maxLength={10000}
        />
      </div>
      {error && <p className="error">{error}</p>}
      <div className="row end">
        <button type="button" className="btn ghost" onClick={onCancel} disabled={busy}>
          Annulla
        </button>
        <button className="btn primary" disabled={busy || !name.trim() || !password}>
          {busy ? 'Salvataggio…' : 'Salva'}
        </button>
      </div>
    </form>
  );
}
