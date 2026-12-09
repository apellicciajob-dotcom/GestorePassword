import { ICONS } from '../../core/icons';
import { IconGlyph } from './EntryIcon';

/** Scelta della categoria/icona. "Iniziale" = nessuna icona (si usa la lettera del nome). */
export default function IconPicker({
  value,
  onChange,
}: {
  value: string | undefined;
  onChange: (icon: string | undefined) => void;
}) {
  return (
    <div className="field">
      <span className="label-like">Icona (facoltativa)</span>
      <div className="icon-grid" role="radiogroup" aria-label="Icona">
        <button
          type="button"
          role="radio"
          aria-checked={!value}
          className={`icon-opt ${!value ? 'on' : ''}`}
          onClick={() => onChange(undefined)}
        >
          <span className="avatar">A</span>
          <small>Iniziale</small>
        </button>
        {ICONS.map((i) => (
          <button
            type="button"
            key={i.key}
            role="radio"
            aria-checked={value === i.key}
            className={`icon-opt ${value === i.key ? 'on' : ''}`}
            onClick={() => onChange(i.key)}
          >
            <span className="avatar">
              <IconGlyph icon={i.key} />
            </span>
            <small>{i.label}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
