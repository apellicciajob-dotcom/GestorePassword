/**
 * Aggiornamenti automatici (electron-updater, release su GitHub).
 *
 * Controlla all'avvio e poi ogni 6 ore; se c'è una versione nuova la scarica in background e,
 * a download finito, chiede con una finestra nativa se riavviare per installarla. L'integrità
 * è verificata da electron-updater con l'hash SHA-512 di `latest.yml`. Nessun dato dell'utente
 * viene inviato: è solo una richiesta HTTPS ai file pubblici della Release.
 * Errori (offline, GitHub non raggiungibile…) restano silenziosi: riproverà al controllo dopo.
 */
import { app, dialog, type BrowserWindow } from 'electron';
import { autoUpdater } from 'electron-updater';
import { tr } from '../core';

const CHECK_EVERY_MS = 6 * 60 * 60 * 1000;
const FIRST_CHECK_DELAY_MS = 5000;

export function setupAutoUpdate(getWindow: () => BrowserWindow | null): void {
  // In sviluppo non c'è nessun installer da aggiornare.
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = false; // si installa solo se l'utente lo accetta
  autoUpdater.allowPrerelease = false;
  autoUpdater.logger = null;

  let asked = false; // una sola domanda per sessione: "Più tardi" non deve ripresentarsi a ogni controllo
  autoUpdater.on('update-downloaded', (info) => {
    if (asked) return;
    asked = true;
    const win = getWindow();
    const options = {
      type: 'info' as const,
      title: tr('Aggiornamento disponibile'),
      message: tr('È disponibile una nuova versione di ApexCore. Vuoi riavviare per installarla?'),
      detail: tr(
        'Versione {{version}}. Il vault verrà bloccato e riaperto con la master password.',
        {
          version: info.version,
        },
      ),
      buttons: [tr('Riavvia e installa'), tr('Più tardi')],
      defaultId: 0,
      cancelId: 1,
      noLink: true,
    };
    void (win ? dialog.showMessageBox(win, options) : dialog.showMessageBox(options)).then((r) => {
      if (r.response === 0) autoUpdater.quitAndInstall(true, true);
    });
  });
  autoUpdater.on('error', (err) => console.warn('[aggiornamenti]', err.message));

  const check = () => void autoUpdater.checkForUpdates().catch(() => undefined);
  setTimeout(check, FIRST_CHECK_DELAY_MS);
  setInterval(check, CHECK_EVERY_MS).unref();
}
