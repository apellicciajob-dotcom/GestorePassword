import { useId, useMemo, useState } from 'react';
import { suggestSites, type SiteSuggestion } from '../../core/sites';
import { api, run } from '../lib/api';
import Info from './Info';
import { useTranslation } from 'react-i18next';

/**
 * Campo "nome" con suggerimenti da un elenco locale di siti comuni. Scegliendone uno si compila anche
 * l'URL. Se non c'è nulla di adatto compare "Cerca sul Web" (apre il browser predefinito).
 */
export default function NameSuggest({
  id,
  label,
  value,
  onChange,
  onPick,
  onBlurName,
  onError,
  withUrl,
  tip,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onPick: (s: SiteSuggestion) => void;
  onBlurName: () => void;
  onError: (m: string) => void;
  /** Il tipo ha un campo URL: ha senso suggerire siti e cercare sul web. */
  withUrl: boolean;
  tip?: string;
}) {
  const { t } = useTranslation();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const options = useMemo(() => (withUrl ? suggestSites(value) : []), [value, withUrl]);
  const exact = options.some((o) => o.name.toLowerCase() === value.trim().toLowerCase());
  const showList = open && options.length > 0 && !exact;

  function choose(o: SiteSuggestion) {
    onPick(o);
    setOpen(false);
    setActive(-1);
  }

  return (
    <div className="field suggest">
      <label htmlFor={id}>
        {label} *{tip && <Info text={tip} />}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          // Ritardo: lascia il tempo al clic su un suggerimento.
          setTimeout(() => setOpen(false), 150);
          onBlurName();
        }}
        onKeyDown={(e) => {
          if (!showList) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => (a + 1) % options.length);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => (a <= 0 ? options.length - 1 : a - 1));
          } else if (e.key === 'Enter' && active >= 0) {
            e.preventDefault();
            choose(options[active]!);
          } else if (e.key === 'Escape') {
            e.stopPropagation();
            setOpen(false);
          }
        }}
        autoFocus
        maxLength={200}
        autoComplete="off"
        role={withUrl ? 'combobox' : undefined}
        aria-expanded={withUrl ? showList : undefined}
        aria-controls={withUrl ? listId : undefined}
      />
      {showList && (
        <ul className="suggest-list" id={listId} role="listbox">
          {options.map((o, i) => (
            <li key={o.name} role="option" aria-selected={i === active}>
              <button
                type="button"
                className={i === active ? 'on' : ''}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
              >
                <strong>{o.name}</strong>
                <small>{o.url}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
      {withUrl && value.trim().length >= 2 && options.length === 0 && (
        <div className="row">
          <button
            type="button"
            className="btn small"
            data-tip={t('Apre il browser con una ricerca del nome, per trovare l’indirizzo giusto')}
            onClick={async () => {
              const r = await run(api.searchWeb(value));
              if (r.error !== undefined) onError(r.error);
            }}
          >
            {t('Cerca sul Web')}
          </button>
          <small className="muted">
            {t("Non è nell'elenco locale: apre il browser con una ricerca del nome.")}
          </small>
        </div>
      )}
    </div>
  );
}
