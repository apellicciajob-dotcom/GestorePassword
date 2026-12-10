import { useTranslation } from 'react-i18next';
import logoMark from '../assets/logo-mark.png';
import logoHeader from '../assets/logo-header.png';

/** Marchio dell'app: esagono con lucchetto e nome. */
export default function Brand({ large = false }: { large?: boolean }) {
  const { t } = useTranslation();
  return (
    <span className={`brand ${large ? 'large' : ''}`}>
      {large ? (
        <img
          className="brand-mark"
          src={logoMark}
          height={64}
          alt=""
          aria-hidden="true"
          draggable={false}
        />
      ) : (
        <img
          className="brand-mark"
          src={logoHeader}
          height={40}
          alt={t('ApexCore Password Manager')}
          draggable={false}
        />
      )}
      <span className="version" data-tip={t('Versione dell’app installata')}>
        v{__APP_VERSION__}
      </span>
    </span>
  );
}
