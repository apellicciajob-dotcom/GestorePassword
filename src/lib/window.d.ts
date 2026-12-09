import type { VaultApi } from '../../core/api';

declare global {
  /** Versione dell'app (da package.json, iniettata da Vite alla compilazione). */
  const __APP_VERSION__: string;

  interface Window {
    /** API esposta dal preload (electron/preload.ts). */
    vaultApi: VaultApi;
  }
}

export {};
