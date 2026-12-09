/** Marchio dell'app: scudo con serratura e nome. */
export default function Brand({ large = false }: { large?: boolean }) {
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
        <rect x="11" y="14" width="10" height="8" rx="1.8" fill="#fff" />
        <path
          d="M13 14v-2.2a3 3 0 0 1 6 0V14"
          fill="none"
          stroke="#fff"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      {!large && <span className="brand-name">VaultPersonale</span>}
      <span className="version" data-tip="Versione dell’app installata">
        v{__APP_VERSION__}
      </span>
    </span>
  );
}
