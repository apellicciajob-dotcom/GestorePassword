import { useTranslation } from 'react-i18next';
import logoMark from '../assets/logo-mark.png';

/** Marchio dell'app: esagono con lucchetto e nome. */
export default function Brand({ large = false }: { large?: boolean }) {
  const { t } = useTranslation();
  const size = large ? 64 : 34;
  return (
    <span className={`brand ${large ? 'large' : ''}`}>
      <img
        className="brand-mark"
        src={logoMark}
        height={size}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
      {!large && <span className="brand-name">{t('ApexCore Password Manager')}</span>}
      <span className="version" data-tip={t('Versione dell’app installata')}>
        v{__APP_VERSION__}
      </span>
    </span>
  );
}
