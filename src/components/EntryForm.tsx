import { useState, type FormEvent } from 'react';
import type { EntryFull, EntryInput, EntryType } from '../../core/api';
import { typeDef } from '../../core/vault/types';
import PasswordField from './PasswordField';

/** Modulo di aggiunta/modifica generato dal registro dei tipi. Il copia-incolla funziona ovunque. */
export default function EntryForm({
  type,
  initial,
  busy,
  error,
  onSubmit,
  onCancel,
  suggested,
}: {
  type: EntryType;
  initial?: EntryFull;
  busy: boolean;
  error: string;
  onSubmit: (input: EntryInput) => void;
  onCancel: () => void;
  /** Password proposta dal generatore: `id` cambia a ogni "Usa questa". */
  suggested?: { value: string; id: number };
}) {
  const def = typeDef(type);
  const [name, setName] = useState(initial?.name ?? '');
  const [values, setValues] = useState<Record<string, string>>(initial?.fields ?? {});
  const [seenSuggestion, setSeenSuggestion] = useState(suggested?.id ?? 0);
  const generatable = def.fields.find((f) => f.generatable)?.key;
  if (suggested && suggested.id !== seenSuggestion) {
    setSeenSuggestion(suggested.id);
    if (generatable) setValues((v) => ({ ...v, [generatable]: suggested.value }));
  }

  const set = (key: string, value: string) => setValues((v) => ({ ...v, [key]: value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    onSubmit({ type, name, fields: values });
  }

  const missingRequired = def.fields.some((f) => f.required && !(values[f.key] ?? '').trim());

  return (
    <form className="detail" onSubmit={submit}>
      <h2>
        {initial ? 'Modifica' : 'Nuova voce'} · {def.label}
      </h2>
      <div className="field">
        <label htmlFor="f-name">{def.nameLabel} *</label>
        <input
          id="f-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          maxLength={200}
        />
      </div>
      {def.fields.map((f) => {
        const id = `f-${f.key}`;
        const label = `${f.label}${f.required ? ' *' : ''}`;
        const value = values[f.key] ?? '';
        if (f.secret && !f.multiline) {
          return (
            <PasswordField
              key={f.key}
              id={id}
              label={label}
              value={value}
              onChange={(e) => set(f.key, e.target.value)}
              maxLength={f.maxLength}
              inputMode={f.numeric ? 'numeric' : undefined}
            />
          );
        }
        return (
          <div className="field" key={f.key}>
            <label htmlFor={id}>{label}</label>
            {f.multiline ? (
              <textarea
                id={id}
                value={value}
                onChange={(e) => set(f.key, e.target.value)}
                rows={f.secret ? 8 : 4}
                maxLength={f.maxLength}
                spellCheck={false}
              />
            ) : (
              <input
                id={id}
                type={f.kind === 'date' ? 'date' : 'text'}
                value={value}
                onChange={(e) => set(f.key, e.target.value)}
                placeholder={f.placeholder}
                maxLength={f.maxLength}
                autoComplete="off"
              />
            )}
          </div>
        );
      })}
      {def.requireOneOf && (
        <p className="muted small-text">Compila almeno uno tra i campi riservati.</p>
      )}
      {error && <p className="error">{error}</p>}
      <div className="row end">
        <button type="button" className="btn ghost" onClick={onCancel} disabled={busy}>
          Annulla
        </button>
        <button className="btn primary" disabled={busy || !name.trim() || missingRequired}>
          {busy ? 'Salvataggio…' : 'Salva'}
        </button>
      </div>
    </form>
  );
}
