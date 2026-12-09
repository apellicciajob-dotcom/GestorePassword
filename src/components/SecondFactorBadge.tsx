import type { VaultStatus } from '../../core/api';

/** Avviso permanente sullo stato del secondo fattore. */
export default function SecondFactorBadge({ status }: { status: VaultStatus['secondFactor'] }) {
  return (
    <span
      className={`badge ${status.active ? 'ok' : 'warn'}`}
      title={status.active ? undefined : 'Il vault è protetto solo dalla master password.'}
    >
      <span aria-hidden="true">{status.active ? '●' : '▲'}</span> {status.message}
    </span>
  );
}
