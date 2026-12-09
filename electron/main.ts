/**
 * Processo main di Electron.
 * Responsabilità: creare la finestra, applicare l'hardening di sicurezza ed esporre
 * (via IPC) le sole operazioni che il renderer può richiedere. Il renderer non ha
 * accesso a Node, al filesystem o alla crittografia: tutto passa da qui.
 */
import {
  app,
  BrowserWindow,
  Menu,
  session,
  ipcMain,
  shell,
  type IpcMainInvokeEvent,
} from 'electron';
import path from 'node:path';

// In sviluppo scripts/dev.mjs imposta questa variabile con l'URL del dev server Vite.
const DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;
const isDev = Boolean(DEV_SERVER_URL);

/** Origine consentita per le chiamate IPC. */
function isTrustedSender(event: IpcMainInvokeEvent): boolean {
  const url = event.senderFrame?.url ?? '';
  return isDev ? url.startsWith(DEV_SERVER_URL as string) : url.startsWith('file://');
}

function registerIpc(): void {
  // Esempio minimo di canale IPC: informazioni non sensibili sull'app.
  ipcMain.handle('app:info', (event) => {
    if (!isTrustedSender(event)) throw new Error('Sender IPC non autorizzato');
    return { version: app.getVersion(), platform: process.platform };
  });
}

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 720,
    minHeight: 520,
    resizable: true, // requisito: finestra ridimensionabile
    show: false,
    backgroundColor: '#14181B',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, // il preload gira in un mondo JS separato dalla pagina
      nodeIntegration: false, // niente Node nel renderer
      sandbox: true, // renderer in sandbox OS
      webSecurity: true,
      allowRunningInsecureContent: false,
      devTools: isDev, // DevTools solo in sviluppo
      spellcheck: false,
    },
  });

  win.once('ready-to-show', () => win.show());

  // Nessuna nuova finestra: i link esterni (https) si aprono nel browser di sistema.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url);
    return { action: 'deny' };
  });

  // Nessuna navigazione fuori dall'app.
  win.webContents.on('will-navigate', (event, url) => {
    const allowed = isDev ? url.startsWith(DEV_SERVER_URL as string) : url.startsWith('file://');
    if (!allowed) event.preventDefault();
  });

  // Nessun <webview>.
  win.webContents.on('will-attach-webview', (event) => event.preventDefault());

  if (isDev) {
    void win.loadURL(DEV_SERVER_URL as string);
  } else {
    void win.loadFile(path.join(__dirname, '..', '..', 'dist', 'index.html'));
  }
}

// Una sola istanza: evita due processi sullo stesso vault.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  void app.whenReady().then(() => {
    // Nega ogni richiesta di permessi (camera, microfono, geolocalizzazione, ecc.).
    session.defaultSession.setPermissionRequestHandler((_wc, _perm, callback) => callback(false));
    session.defaultSession.setPermissionCheckHandler(() => false);

    // Menu minimo che mantiene copia/incolla/seleziona tutto funzionanti.
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        {
          label: 'Modifica',
          submenu: [
            { role: 'undo', label: 'Annulla' },
            { role: 'redo', label: 'Ripeti' },
            { type: 'separator' },
            { role: 'cut', label: 'Taglia' },
            { role: 'copy', label: 'Copia' },
            { role: 'paste', label: 'Incolla' },
            { role: 'selectAll', label: 'Seleziona tutto' },
          ],
        },
      ]),
    );

    registerIpc();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}

// Blocca qualunque tentativo di creare finestre/webview non previste.
app.on('web-contents-created', (_e, contents) => {
  contents.on('will-attach-webview', (event) => event.preventDefault());
});
