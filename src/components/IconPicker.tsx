import { ICONS } from '../../core/icons';
import { IconGlyph } from './EntryIcon';
import Info from './Info';
import { useTranslation } from 'react-i18next';

/** Scelta della categoria/icona. "Iniziale" = nessuna icona (si usa la lettera del nome). */
export default function IconPicker({
  value,
  onChange,
}: {
  value: string | undefined;
  onChange: (icon: string | undefined) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="field">
      <span className="label-like">
        {t('Icona (facoltativa)')}
        <Info
          text={t(
            'Serve solo a riconoscere la voce a colpo d’occhio nell’elenco. Se non scegli nulla si usa l’iniziale del nome.',
          )}
        />
      </span>
      <div className="icon-grid" role="radiogroup" aria-label={t('Icona')}>
        <button
          type="button"
          role="radio"
          aria-checked={!value}
          className={`icon-opt ${!value ? 'on' : ''}`}
          data-tip={t('Nessuna icona: nell’elenco compare la prima lettera del nome')}
          onClick={() => onChange(undefined)}
        >
          <span className="avatar">A</span>
          <small>{t('Iniziale')}</small>
        </button>
        {ICONS.map((i) => (
          <button
            type="button"
            key={i.key}
            role="radio"
            aria-checked={value === i.key}
            className={`icon-opt ${value === i.key ? 'on' : ''}`}
            data-tip={t('Categoria: {{label}}', { label: t(i.label) })}
            onClick={() => onChange(i.key)}
          >
            <span className="avatar">
              <IconGlyph icon={i.key} />
            </span>
            <small>{t(i.label)}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
