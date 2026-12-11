/**
 * Aggiornamenti automatici (electron-updater, release su GitHub).
 *
 * Controlla all'avvio e poi ogni 6 ore; se c'è una versione nuova la scarica in background e,
 * a download finito, chiede con una finestra nativa se riavviare per installarla. L'integrità
 * è verificata da electron-updater con l'hash SHA-512 di `latest.yml`. Nessun dato dell'utente
 * viene inviato: è solo una richiesta HTTPS ai file pubblici della Release.
 * Errori (offline, GitHub non raggiungibile…) restano silenziosi: riproverà al controllo dopo.
 */
import { appendFileSync, existsSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { app, dialog, type BrowserWindow } from 'electron';
import { autoUpdater } from 'electron-updater';
import { tr } from '../core';

const CHECK_EVERY_MS = 6 * 60 * 60 * 1000;
const FIRST_CHECK_DELAY_MS = 5000;

const MAX_LOG_BYTES = 200_000;

/** Log degli aggiornamenti (`aggiornamenti.log` nella cartella dati): solo eventi tecnici, nessun dato dell'utente. */
function createLog(): { write: (level: string, ...args: unknown[]) => void; file: string } {
  const file = path.join(app.getPath('userData'), 'aggiornamenti.log');
  try {
    if (existsSync(file) && statSync(file).size > MAX_LOG_BYTES) writeFileSync(file, '');
  } catch {
    /* il log è facoltativo */
  }
  const write = (level: string, ...args: unknown[]) => {
    const text = args
      .map((a) =>
        a instanceof Error ? (a.stack ?? a.message) : typeof a === 'string' ? a : JSON.stringify(a),
      )
      .join(' ');
    try {
      appendFileSync(file, `${new Date().toISOString()} [${level}] ${text}\n`);
    } catch {
      /* il log è facoltativo */
    }
  };
  return { write, file };
}

export function setupAutoUpdate(getWindow: () => BrowserWindow | null): void {
  // In sviluppo non c'è nessun installer da aggiornare.
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = false; // si installa solo se l'utente lo accetta
  autoUpdater.allowPrerelease = false;
  const log = createLog();
  autoUpdater.logger = {
    info: (m?: unknown) => log.write('info', m),
    warn: (m?: unknown) => log.write('warn', m),
    error: (m?: unknown) => log.write('error', m),
    debug: (m?: unknown) => log.write('debug', m),
  };
  log.write('info', `Avvio v${app.getVersion()}: controllo aggiornamenti attivo`);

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
      log.write(
        'info',
        `Risposta alla finestra: ${r.response === 0 ? 'riavvia e installa' : 'più tardi'}`,
      );
      if (r.response === 0) autoUpdater.quitAndInstall(true, true);
    });
  });
  autoUpdater.on('checking-for-update', () => log.write('info', 'Controllo in corso…'));
  autoUpdater.on('update-available', (i) =>
    log.write('info', `Nuova versione trovata: ${i.version}`),
  );
  autoUpdater.on('update-not-available', (i) =>
    log.write('info', `Nessun aggiornamento (ultima versione online: ${i.version})`),
  );
  autoUpdater.on('update-downloaded', (i) => log.write('info', `Scaricata la ${i.version}`));
  autoUpdater.on('error', (err) => log.write('error', err));

  const check = () =>
    void autoUpdater.checkForUpdates().catch((e: unknown) => log.write('error', e));
  setTimeout(check, FIRST_CHECK_DELAY_MS);
  setInterval(check, CHECK_EVERY_MS).unref();
}
