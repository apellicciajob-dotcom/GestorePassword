/**
 * Preload: l'UNICO ponte tra renderer e main. Espone un'API minima e tipizzata (core/api.ts);
 * non espone mai ipcRenderer né altri oggetti Electron/Node.
 */
import { contextBridge, ipcRenderer } from 'electron';
import type { VaultApi } from '../core/api';

const call = (channel: string, ...args: unknown[]) => ipcRenderer.invoke(channel, ...args);

const api: VaultApi = {
  getAppInfo: () => call('app:info'),
  getStatus: () => call('vault:status'),
  getLanguage: () => call('app:language'),
  beginSetup: (password) => call('vault:beginSetup', password),
  confirmSetup: () => call('vault:confirmSetup'),
  cancelSetup: () => call('vault:cancelSetup'),
  unlock: (password) => call('vault:unlock', password),
  unlockWithRecovery: (password, key) => call('vault:unlockRecovery', password, key),
  lock: () => call('vault:lock'),
  listEntries: () => call('vault:list'),
  getEntry: (id) => call('vault:get', id),
  listTrash: () => call('vault:listTrash'),
  restoreEntry: (id) => call('vault:restore', id),
  purgeEntry: (id) => call('vault:purge', id),
  emptyTrash: () => call('vault:emptyTrash'),
  importCsvPick: () => call('import:pick'),
  importCsvConfirm: (type) => call('import:confirm', type),
  applyUrls: (items) => call('vault:applyUrls', items),
  convertToMultiple: (id) => call('vault:convert', id),
  importCsvCancel: () => call('import:cancel'),
  saveImportReport: () => call('import:saveReport'),
  saveCsvTemplate: () => call('import:template'),
  openCsvTemplate: () => call('import:openTemplate'),
  changeMasterPassword: (oldPassword, newPassword) =>
    call('vault:changePassword', oldPassword, newPassword),
  exportPlainCsv: (password) => call('export:plainCsv', password),
  pickBackupFolder: () => call('settings:pickBackupDir'),
  exportBackup: (password) => call('backup:export', password),
  restorePick: () => call('backup:pick'),
  restorePreview: (password) => call('backup:preview', password),
  restoreConfirm: (mode) => call('backup:confirm', mode),
  restoreCancel: () => call('backup:cancel'),
  getShortcutStatus: () => call('settings:shortcutStatus'),
  runAudit: () => call('vault:audit'),
  searchWeb: (text) => call('web:search', text),
  revealField: (id, key) => call('vault:reveal', id, key),
  getEntryForEdit: (id) => call('vault:getForEdit', id),
  addEntry: (input) => call('vault:add', input),
  updateEntry: (id, input) => call('vault:update', id, input),
  deleteEntry: (id) => call('vault:delete', id),
  copyField: (id, field) => call('vault:copy', id, field),
  copyText: (text) => call('clipboard:copyText', text),
  getSettings: () => call('settings:get'),
  setSettings: (patch) => call('settings:set', patch),
  reportActivity: () => ipcRenderer.send('vault:activity'),
  onLocked: (callback) => {
    const listener = () => callback();
    ipcRenderer.on('vault:locked', listener);
    return () => ipcRenderer.removeListener('vault:locked', listener);
  },
};

contextBridge.exposeInMainWorld('vaultApi', api);
