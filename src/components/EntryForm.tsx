import { useState, type FormEvent } from 'react';
import type { EntryFull, EntryInput, EntryType } from '../../core/api';
import { typeDef } from '../../core/vault/types';
import { fieldHint, nameHint, typeHint } from '../../core/vault/hints';
import { guessUrl, looksLikeUrl } from '../../core/sites';
import IconPicker from './IconPicker';
import Info from './Info';
import NameSuggest from './NameSuggest';
import PasswordField from './PasswordField';
import StrengthMeter from './StrengthMeter';
import { useTranslation } from 'react-i18next';

/** Modulo di aggiunta/modifica generato dal registro dei tipi. Il copia-incolla funziona ovunque. */
export default function EntryForm({
  type,
  initial,
  busy,
  error,
  onSubmit,
  onCancel,
  suggested,
  onNotify,
}: {
  type: EntryType;
  initial?: EntryFull;
  busy: boolean;
  error: string;
  onSubmit: (input: EntryInput) => void;
  onCancel: () => void;
  /** Password proposta dal generatore: `id` cambia a ogni "Usa questa". */
  suggested?: { value: string; id: number };
  onNotify: (m: string) => void;
}) {
  const { t } = useTranslation();
  const def = typeDef(type);
  const [name, setName] = useState(initial?.name ?? '');
  const [icon, setIcon] = useState<string | undefined>(initial?.icon);
  const [urlGuessed, setUrlGuessed] = useState(false);
  const [values, setValues] = useState<Record<string, string>>(initial?.fields ?? {});
  const [seenSuggestion, setSeenSuggestion] = useState(suggested?.id ?? 0);
  const generatable = def.fields.find((f) => f.generatable)?.key;
  if (suggested && suggested.id !== seenSuggestion) {
    setSeenSuggestion(suggested.id);
    if (generatable) setValues((v) => ({ ...v, [generatable]: suggested.value }));
  }

  const hasUrl = def.fields.some((f) => f.key === 'url');
  const set = (key: string, value: string) => setValues((v) => ({ ...v, [key]: value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    onSubmit({ type, name, icon, fields: values });
  }

  const missingRequired = def.fields.some((f) => f.required && !(values[f.key] ?? '').trim());

  return (
    <form className="detail" onSubmit={submit}>
      <h2>
        {initial ? t('Modifica') : t('Nuova voce')} · {t(def.label)}
        <Info text={typeHint(type)} />
      </h2>
      <p className="muted small-text form-lead">{t('I campi con * sono obbligatori.')}</p>
      <NameSuggest
        id="f-name"
        tip={nameHint()}
        label={t(def.nameLabel)}
        value={name}
        withUrl={hasUrl}
        onChange={(v) => {
          setName(v);
          // Se l'URL era solo un'ipotesi, si aggiorna con il nome; se l'ha scritto l'utente non si tocca.
          if (urlGuessed) set('url', '');
        }}
        onPick={(site) => {
          setName(site.name);
          set('url', site.url);
          setUrlGuessed(false);
        }}
        onBlurName={() => {
          if (!hasUrl || (values.url ?? '') !== '' || name.trim().length < 2) return;
          const guess = looksLikeUrl(name)
            ? `https://${name.trim().replace(/^https?:\/\//i, '')}`
            : guessUrl(name);
          if (guess) {
            set('url', guess);
            setUrlGuessed(true);
          }
        }}
        onError={onNotify}
      />
      {def.fields.map((f) => {
        const id = `f-${f.key}`;
        const label = `${t(f.label)}${f.required ? ' *' : ''}`;
        const value = values[f.key] ?? '';
        const tip = fieldHint(type, f.key);
        if (f.secret && !f.multiline) {
          return (
            <div key={f.key}>
              <PasswordField
                id={id}
                label={label}
                tip={tip}
                value={value}
                onChange={(e) => set(f.key, e.target.value)}
                maxLength={f.maxLength}
                inputMode={f.numeric ? 'numeric' : undefined}
              />
              {f.strength && <StrengthMeter password={value} />}
            </div>
          );
        }
        return (
          <div className="field" key={f.key}>
            <label htmlFor={id}>
              {label}
              {tip && <Info text={tip} />}
            </label>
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
                onChange={(e) => {
                  set(f.key, e.target.value);
                  if (f.key === 'url') setUrlGuessed(false);
                }}
                placeholder={f.placeholder ? t(f.placeholder) : undefined}
                maxLength={f.maxLength}
                autoComplete="off"
              />
            )}
            {f.key === 'url' && urlGuessed && (
              <small className="muted">
                {t('URL ipotizzato dal nome: controllalo prima di salvare.')}
              </small>
            )}
          </div>
        );
      })}
      <IconPicker value={icon} onChange={setIcon} />
      {def.requireOneOf && (
        <p className="muted small-text">{t('Compila almeno uno tra i campi riservati.')}</p>
      )}
      {error && <p className="error">{error}</p>}
      <div className="row end">
        <button
          type="button"
          className="btn ghost"
          onClick={onCancel}
          disabled={busy}
          data-tip={t('Chiude il modulo senza salvare le modifiche')}
        >
          {t('Annulla')}
        </button>
        <button
          className="btn primary"
          disabled={busy || !name.trim() || missingRequired}
          data-tip={
            !name.trim() || missingRequired
              ? t('Compila prima i campi obbligatori (contrassegnati con *)')
              : t('Salva la voce nel vault (cifrata)')
          }
        >
          {busy ? t('Salvataggio…') : t('Salva')}
        </button>
      </div>
    </form>
  );
}
