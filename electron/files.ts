/** Finestre di selezione file e apertura del browser: tutto nel processo main, mai nel renderer. */
import { app, dialog, shell, type BrowserWindow } from 'electron';
import { BACKUP_EXTENSION, tr } from '../core';
import { AppError } from './errors';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { resolveBackupStart } from './backup-dir';
import { xlsxToCsvText } from './xlsx';
import {
  TEMPLATE_XLSX_FILE_NAME,
  cleanTemplateDir,
  openTemplateFile,
  type TemplateOpenResult,
} from './template-file';

/** Cartella temporanea del modello CSV aperto con Excel. */
export const templateDir = (): string =>
  path.join(app.getPath('temp'), 'ApexCore Password Manager');
/** Cancella anche la cartella usata dalle versioni precedenti (0.1.1). */
const oldTemplateDir = (): string => path.join(app.getPath('temp'), 'VaultPersonale');
export const cleanTemplate = async (): Promise<boolean> =>
  (await Promise.all([cleanTemplateDir(templateDir()), cleanTemplateDir(oldTemplateDir())])).every(
    Boolean,
  );
const MAX_BACKUP_BYTES = 64 * 1024 * 1024;
export const MAX_CSV_BYTES = 10 * 1024 * 1024;

export interface FilePort {
  /** Selettore di un CSV o di un file Excel (.xlsx), già convertito in testo; null se l'utente annulla. */
  pickCsv(): Promise<{ name: string; text: string } | null>;
  /** Salvataggio di un CSV; false se l'utente annulla. */
  saveCsv(defaultName: string, text: string, title?: string): Promise<boolean>;
  /** Scrive il modello Excel in una cartella temporanea e lo apre con il programma predefinito. */
  openTemplate(bytes: Uint8Array): Promise<TemplateOpenResult>;
  /** Selettore di cartella (per la cartella predefinita dei backup); null se annulla. */
  pickFolder(startDir: string): Promise<string | null>;
  /** Dove salvare il backup: l'utente sceglie liberamente cartella e nome. Restituisce il percorso o null se annulla. */
  saveBackup(defaultName: string, bytes: Uint8Array, defaultDir: string): Promise<string | null>;
  /** Selettore di un file .vpbackup; null se annulla. */
  pickBackup(): Promise<{ name: string; bytes: Uint8Array } | null>;
  /** Apre nel browser predefinito la ricerca web di `text` (solo https verso il motore di ricerca). */
  openWebSearch(text: string): Promise<void>;
}

export function createFilePort(getWindow: () => BrowserWindow | null): FilePort {
  return {
    async pickCsv() {
      const win = getWindow();
      const options = {
        title: tr('Importa da CSV o Excel'),
        properties: ['openFile' as const],
        filters: [{ name: tr('File CSV o Excel'), extensions: ['csv', 'txt', 'xlsx'] }],
      };
      const r = win
        ? await dialog.showOpenDialog(win, options)
        : await dialog.showOpenDialog(options);
      const file = r.filePaths[0];
      if (r.canceled || !file) return null;
      const stat = await fs.stat(file);
      if (stat.size > MAX_CSV_BYTES)
        throw new AppError('INVALID_INPUT', 'File troppo grande (massimo 10 MB).');
      const name = path.basename(file);
      if (file.toLowerCase().endsWith('.xlsx')) {
        return { name, text: xlsxToCsvText(new Uint8Array(await fs.readFile(file))) };
      }
      return { name, text: await fs.readFile(file, 'utf8') };
    },
    async saveCsv(defaultName, text, title = tr('Salva il modello CSV')) {
      const win = getWindow();
      const options = {
        title,
        defaultPath: defaultName,
        filters: [{ name: tr('File CSV'), extensions: ['csv'] }],
      };
      const r = win
        ? await dialog.showSaveDialog(win, options)
        : await dialog.showSaveDialog(options);
      if (r.canceled || !r.filePath) return false;
      // Il testo del modello inizia già con il BOM UTF-8 (Excel legge bene le lettere accentate).
      await fs.writeFile(r.filePath, text, 'utf8');
      return true;
    },
    openTemplate: (bytes) =>
      openTemplateFile(templateDir(), bytes, (f) => shell.openPath(f), TEMPLATE_XLSX_FILE_NAME),
    async pickFolder(startDir) {
      const win = getWindow();
      const options = {
        title: tr('Scegli la cartella predefinita per i backup'),
        defaultPath: startDir || app.getPath('downloads'),
        properties: ['openDirectory' as const, 'createDirectory' as const],
      };
      const r = win
        ? await dialog.showOpenDialog(win, options)
        : await dialog.showOpenDialog(options);
      return r.canceled ? null : (r.filePaths[0] ?? null);
    },
    async saveBackup(defaultName, bytes, defaultDir) {
      const win = getWindow();
      const downloads = app.getPath('downloads');
      const start = await resolveBackupStart(defaultDir, downloads);
      if (start.missing !== null) {
        // Cartella predefinita non raggiungibile (NAS spento, disco rimosso…). La preferenza NON viene toccata:
        // si chiede solo cosa fare per questa volta.
        const note = {
          type: 'warning' as const,
          title: tr('Cartella dei backup non raggiungibile'),
          message: tr('La cartella predefinita per i backup non è raggiungibile.'),
          detail: tr(
            '{{path}}\n\nPotrebbe essere un NAS spento o non collegato, o un disco rimosso. La cartella predefinita resta memorizzata: la prossima volta, se sarà di nuovo raggiungibile, verrà usata di nuovo.\n\nVuoi usare la cartella Download per questa volta?',
            { path: start.missing },
          ),
          buttons: [tr('Usa Download questa volta'), tr('Scegli un’altra cartella'), tr('Annulla')],
          defaultId: 0,
          cancelId: 2,
        };
        const choice = win
          ? await dialog.showMessageBox(win, note)
          : await dialog.showMessageBox(note);
        if (choice.response === 2) return null;
        if (choice.response === 0) start.dir = downloads;
      }
      const options = {
        title: tr('Salva il backup cifrato'),
        defaultPath: path.join(start.dir, defaultName),
        buttonLabel: tr('Salva backup'),
        filters: [{ name: tr('Backup ApexCore Password Manager'), extensions: [BACKUP_EXTENSION] }],
        properties: ['showOverwriteConfirmation' as const, 'createDirectory' as const],
      };
      const r = win
        ? await dialog.showSaveDialog(win, options)
        : await dialog.showSaveDialog(options);
      if (r.canceled || !r.filePath) return null;
      const target = r.filePath.toLowerCase().endsWith(`.${BACKUP_EXTENSION}`)
        ? r.filePath
        : `${r.filePath}.${BACKUP_EXTENSION}`;
      // Scrittura in un file temporaneo nella stessa cartella, controllo di rilettura, poi rinomina.
      const tmp = `${target}.tmp`;
      try {
        await fs.writeFile(tmp, bytes);
        const back = await fs.readFile(tmp);
        if (back.length !== bytes.length || !back.equals(Buffer.from(bytes))) {
          throw new AppError(
            'INVALID_INPUT',
            'Il file scritto non coincide: controlla la cartella di destinazione.',
          );
        }
        await fs.rename(tmp, target);
      } catch (e) {
        await fs.rm(tmp, { force: true }).catch(() => undefined);
        throw e;
      }
      return target;
    },
    async pickBackup() {
      const win = getWindow();
      const options = {
        title: tr('Scegli il backup da ripristinare'),
        properties: ['openFile' as const],
        filters: [
          { name: tr('Backup ApexCore Password Manager'), extensions: [BACKUP_EXTENSION] },
          { name: tr('Tutti i file'), extensions: ['*'] },
        ],
      };
      const r = win
        ? await dialog.showOpenDialog(win, options)
        : await dialog.showOpenDialog(options);
      const file = r.filePaths[0];
      if (r.canceled || !file) return null;
      const stat = await fs.stat(file);
      if (stat.size > MAX_BACKUP_BYTES) throw new AppError('INVALID_INPUT', 'File troppo grande.');
      return { name: path.basename(file), bytes: new Uint8Array(await fs.readFile(file)) };
    },
    async openWebSearch(text) {
      const q = text.replace(/\s+/g, ' ').trim().slice(0, 200);
      if (!q) return;
      await shell.openExternal(`https://duckduckgo.com/?q=${encodeURIComponent(q)}`);
    },
  };
}
