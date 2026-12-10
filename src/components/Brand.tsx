import { useTranslation } from 'react-i18next';
import logoMark from '../assets/logo-mark.png';
import logoHeader from '../assets/logo-header.png';
import logoHeaderLight from '../assets/logo-header-light.png';

/** Marchio dell'app: esagono con lucchetto e nome. */
export default function Brand({
  large = false,
  full = false,
}: {
  large?: boolean;
  /** Logo completo con la scritta, in versione per sfondo chiaro (schermate di sblocco e primo avvio). */
  full?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <span className={`brand ${large ? 'large' : ''}`}>
      {large && full ? (
        <img
          className="brand-mark"
          src={logoHeaderLight}
          height={72}
          alt={t('ApexCore Password Manager')}
          draggable={false}
        />
      ) : large ? (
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
