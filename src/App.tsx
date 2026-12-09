import { useEffect, useState } from 'react';
import type { VaultStatus } from '../core/api';
import SetupScreen from './screens/SetupScreen';
import UnlockScreen from './screens/UnlockScreen';
import VaultScreen from './screens/VaultScreen';
import { api, run } from './lib/api';

/** Sceglie la schermata in base allo stato del vault: setup, sblocco o vault. */
export default function App() {
  const [status, setStatus] = useState<VaultStatus | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    void run(api.getStatus()).then((r) =>
      r.error !== undefined ? setError(r.error) : setStatus(r.data),
    );
  }, []);

  if (error)
    return (
      <main className="center">
        <p className="error">{error}</p>
      </main>
    );
  if (!status)
    return (
      <main className="center">
        <p className="muted">Caricamento…</p>
      </main>
    );
  if (status.phase === 'setup') return <SetupScreen status={status} onDone={setStatus} />;
  if (status.phase === 'locked') return <UnlockScreen status={status} onDone={setStatus} />;
  return <VaultScreen status={status} onLocked={setStatus} />;
}
