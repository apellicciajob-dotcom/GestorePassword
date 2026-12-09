import { useEffect, useState } from 'react';
import { appTitle } from './lib/greeting';

/** Segnaposto della Fase 0: verifica solo che renderer, preload e IPC comunichino. */
export default function App() {
  const [info, setInfo] = useState<{ version: string; platform: string } | null>(null);

  useEffect(() => {
    void window.vaultApi.getAppInfo().then(setInfo);
  }, []);

  return (
    <main className="placeholder">
      <h1>{info ? appTitle(info.version) : 'VaultPersonale'}</h1>
      <p>Scheletro dell'app pronto. Piattaforma: {info?.platform ?? '…'}</p>
      {/* Campo di prova: copia/incolla deve funzionare ovunque. */}
      <input type="text" placeholder="Prova copia/incolla qui" />
    </main>
  );
}
