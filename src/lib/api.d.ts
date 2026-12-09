/** Tipi dell'API esposta dal preload (electron/preload.ts). */
export interface VaultApi {
  getAppInfo(): Promise<{ version: string; platform: string }>;
}

declare global {
  interface Window {
    vaultApi: VaultApi;
  }
}
