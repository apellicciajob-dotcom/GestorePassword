/**
 * Preload: l'UNICO ponte tra renderer e main. Espone un'API minima e tipizzata;
 * non espone mai ipcRenderer né altri oggetti Electron/Node.
 */
import { contextBridge, ipcRenderer } from 'electron';

const api = {
  getAppInfo: (): Promise<{ version: string; platform: string }> => ipcRenderer.invoke('app:info'),
};

contextBridge.exposeInMainWorld('vaultApi', api);
