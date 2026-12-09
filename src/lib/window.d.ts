import type { VaultApi } from '../../core/api';

declare global {
  interface Window {
    /** API esposta dal preload (electron/preload.ts). */
    vaultApi: VaultApi;
  }
}

export {};
