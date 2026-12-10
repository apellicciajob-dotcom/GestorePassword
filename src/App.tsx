import { useEffect, useState } from 'react';
import type { VaultStatus } from '../core/api';
import SetupScreen from './screens/SetupScreen';
import UnlockScreen from './screens/UnlockScreen';
import VaultScreen from './screens/VaultScreen';
import { api, run } from './lib/api';
import { useTranslation } from 'react-i18next';
import { applyLanguage } from './i18n';

/** Sceglie la schermata in base allo stato del vault: setup, sblocco o vault. */
export default function App() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<VaultStatus | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    // Prima la lingua (anche a vault bloccato), poi lo stato: le schermate nascono già tradotte.
    void run(api.getLanguage())
      .then((l) => {
        if (l.error === undefined) applyLanguage(l.data.language);
      })
      .then(() => run(api.getStatus()))
      .then((r) => (r.error !== undefined ? setError(r.error) : setStatus(r.data)));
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
        <p className="muted">{t('Caricamento…')}</p>
      </main>
    );
  if (status.phase === 'setup') return <SetupScreen status={status} onDone={setStatus} />;
  if (status.phase === 'locked') {
    return (
      <UnlockScreen
        status={status}
        notice={notice}
        onDone={(s) => {
          setNotice('');
          setStatus(s);
        }}
      />
    );
  }
  return (
    <VaultScreen
      status={status}
      onLocked={(s, automatic) => {
        // Cambiare schermata smonta il vault: voci, password mostrate e moduli spariscono dalla memoria dell'interfaccia.
        setNotice(automatic ? t('Il vault è stato bloccato automaticamente.') : '');
        setStatus(s);
      }}
    />
  );
}
