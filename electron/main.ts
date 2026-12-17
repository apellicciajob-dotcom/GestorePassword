/**
 * Processo main di Electron.
 * Responsabilità: creare la finestra, applicare l'hardening di sicurezza ed esporre
 * (via IPC) le sole operazioni che il renderer può richiedere. Il renderer non ha
 * accesso a Node, al filesystem o alla crittografia: tutto passa da qui.
 */
import {
  app,
  BrowserWindow,
  clipboard,
  globalShortcut,
  Menu,
  powerMonitor,
  session,
  shell,
} from 'electron';
import path from 'node:path';
import { tr } from '../core';
import { FileSettingsStore, getCredentialName, legacyUserDataDir } from './config';
import { cleanTemplate, createFilePort } from './files';
import { registerIpc, type SenderEvent } from './ipc';
import { createSecondFactor } from './os-auth';
import { setupAutoUpdate } from './updater';
import { FileVaultStorage } from './storage/fileStorage';
import { VaultService } from './vault-service';

// In sviluppo scripts/dev.mjs imposta questa variabile con l'URL del dev server Vite.
const DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;
const isDev = Boolean(DEV_SERVER_URL);

/** Origine consentita per le chiamate IPC. */
export function isTrustedSender(event: SenderEvent): boolean {
  const url = event.senderFrame?.url ?? '';
  return isDev ? url.startsWith(DEV_SERVER_URL as string) : url.startsWith('file://');
}

// Il nome del prodotto è cambiato ma la cartella dati NO: va fissata prima di ogni uso di userData.
app.setPath('userData', legacyUserDataDir(app.getPath('appData')));

let mainWindow: BrowserWindow | null = null;
let vaultService: VaultService | null = null;

/** Cartella dati: %APPDATA%/<nome app>. VAULT_DATA_DIR serve solo per test/sviluppo isolati. */
const dataDir = (): string => process.env.VAULT_DATA_DIR ?? app.getPath('userData');

app.on('will-quit', () => {
  // La seconda istanza (lock già preso) esce prima che l'app sia pronta: globalShortcut non è ancora usabile.
  if (app.isReady()) globalShortcut.unregisterAll();
  void cleanTemplate(); // il modello CSV temporaneo non deve restare in giro
});

/** Porta la finestra in primo piano, anche se minimizzata o coperta (Windows limita il "rubare" il focus). */
function bringToFront(): void {
  const w = mainWindow;
  if (!w || w.isDestroyed()) return;
  if (w.isMinimized()) w.restore();
  w.show();
  w.setAlwaysOnTop(true); // trucco standard: sale sopra le altre finestre, poi si toglie
  w.focus();
  w.moveTop();
  w.setAlwaysOnTop(false);
}

function createVaultService(): VaultService {
  const dir = dataDir();
  return new VaultService({
    storage: new FileVaultStorage(dir),
    settings: new FileSettingsStore(dir),
    locale: app.getLocale(),
    secondFactor: createSecondFactor({
      credentialName: () => getCredentialName(dir),
      getWindowHandle: () => mainWindow?.getNativeWindowHandle(),
    }),
    clipboard,
    shortcut: {
      register(accelerator, handler) {
        try {
          // register() restituisce false se un'altra applicazione ha già quella combinazione.
          if (globalShortcut.register(accelerator, handler)) return { ok: true };
          return {
            ok: false,
            message: tr(
              "La scorciatoia {{key}} è già usata da un'altra applicazione. Scegline un'altra nelle Impostazioni.",
              { key: accelerator },
            ),
          };
        } catch {
          return {
            ok: false,
            message: tr('La scorciatoia {{key}} non è valida su questo sistema.', {
              key: accelerator,
            }),
          };
        }
      },
      unregister: () => globalShortcut.unregisterAll(),
    },
    onLocked: () => mainWindow?.webContents.send('vault:locked'),
    onShortcut: bringToFront,
  });
}

function createWindow(): void {
  const win = (mainWindow = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 720,
    minHeight: 520,
    resizable: true, // requisito: finestra ridimensionabile
    show: false,
    backgroundColor: '#0F172A',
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
  }));
  win.on('closed', () => (mainWindow = null));
  win.on('minimize', () => vaultService?.windowMinimized());
  // Ogni tasto premuto nella finestra conta come attività, anche se la pagina è occupata (reset affidabile).
  win.webContents.on('before-input-event', () => vaultService?.activity());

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

  void app.whenReady().then(async () => {
    void cleanTemplate(); // resti di una sessione precedente (file che era ancora aperto in Excel)
    // Nega ogni richiesta di permessi (camera, microfono, geolocalizzazione, ecc.).
    session.defaultSession.setPermissionRequestHandler((_wc, _perm, callback) => callback(false));
    session.defaultSession.setPermissionCheckHandler(() => false);

    const service = (vaultService = createVaultService());
    await service.getLanguage(); // lingua scelta (anche prima dello sblocco): menu e finestre già tradotti
    // Menu minimo che mantiene copia/incolla/seleziona tutto funzionanti.
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        {
          label: tr('Modifica'),
          submenu: [
            { role: 'undo', label: tr('Annulla') },
            { role: 'redo', label: tr('Ripeti') },
            { type: 'separator' },
            { role: 'cut', label: tr('Taglia') },
            { role: 'copy', label: tr('Copia') },
            { role: 'paste', label: tr('Incolla') },
            { role: 'selectAll', label: tr('Seleziona tutto') },
          ],
        },
      ]),
    );

    registerIpc(
      service,
      isTrustedSender,
      createFilePort(() => mainWindow),
    );
    // Blocca anche quando l'utente blocca Windows o il PC va in sospensione.
    powerMonitor.on('lock-screen', () => service.lockAutomatically());
    powerMonitor.on('suspend', () => service.lockAutomatically());
    createWindow();
    setupAutoUpdate(() => mainWindow);
    void service.preloadShortcut();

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
