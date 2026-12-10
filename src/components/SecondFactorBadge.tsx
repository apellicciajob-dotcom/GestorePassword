import type { VaultStatus } from '../../core/api';
import { useTranslation } from 'react-i18next';

/** Avviso permanente sullo stato del secondo fattore. */
export default function SecondFactorBadge({ status }: { status: VaultStatus['secondFactor'] }) {
  const { t } = useTranslation();
  return (
    <span
      className={`badge ${status.active ? 'ok' : 'warn'}`}
      data-tip={
        status.active
          ? t(
              'Oltre alla master password, il vault chiede la verifica del dispositivo (Windows Hello: volto, impronta o PIN).',
            )
          : t('Il vault è protetto solo dalla master password.')
      }
    >
      <span aria-hidden="true">{status.active ? '●' : '▲'}</span> {status.message}
    </span>
  );
}
