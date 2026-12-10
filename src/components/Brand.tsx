import { useTranslation } from 'react-i18next'; /** Marchio dell'app: scudo con la A di Apex e nome. */
export default function Brand({ large = false }: { large?: boolean }) {
  const { t } = useTranslation();
  const size = large ? 44 : 26;
  return (
    <span className={`brand ${large ? 'large' : ''}`}>
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="brand-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2dd4bf" />
            <stop offset="1" stopColor="#0f766e" />
          </linearGradient>
        </defs>
        <path d="M16 2l11 4v8c0 7.2-4.6 12.6-11 15C9.6 26.6 5 21.2 5 14V6z" fill="url(#brand-g)" />
        <path
          d="M10.5 23.5L16 9l5.5 14.5M12.6 18.8h6.8"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!large && <span className="brand-name">{t('ApexCore Password Manager')}</span>}
      <span className="version" data-tip={t('Versione dell’app installata')}>
        v{__APP_VERSION__}
      </span>
    </span>
  );
}
