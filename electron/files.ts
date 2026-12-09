/** Finestre di selezione file e apertura del browser: tutto nel processo main, mai nel renderer. */
import { app, dialog, shell, type BrowserWindow } from 'electron';
import { BACKUP_EXTENSION } from '../core';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { cleanTemplateDir, openTemplateFile, type TemplateOpenResult } from './template-file';

/** Cartella temporanea del modello CSV aperto con Excel. */
export const templateDir = (): string => path.join(app.getPath('temp'), 'ApexVault Advance');
/** Cancella anche la cartella usata dalle versioni precedenti (0.1.1). */
const oldTemplateDir = (): string => path.join(app.getPath('temp'), 'VaultPersonale');
export const cleanTemplate = async (): Promise<boolean> =>
  (await Promise.all([cleanTemplateDir(templateDir()), cleanTemplateDir(oldTemplateDir())])).every(
    Boolean,
  );
const MAX_BACKUP_BYTES = 64 * 1024 * 1024;
export const MAX_CSV_BYTES = 10 * 1024 * 1024;

export interface FilePort {
  /** Selettore di un CSV; null se l'utente annulla. */
  pickCsv(): Promise<{ name: string; text: string } | null>;
  /** Salvataggio di un CSV; false se l'utente annulla. */
  saveCsv(defaultName: string, text: string): Promise<boolean>;
  /** Scrive il modello in una cartella temporanea e lo apre con il programma predefinito per i .csv. */
  openTemplate(text: string): Promise<TemplateOpenResult>;
  /** Dove salvare il backup: l'utente sceglie liberamente cartella e nome. Restituisce il percorso o null se annulla. */
  saveBackup(defaultName: string, bytes: Uint8Array): Promise<string | null>;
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
        title: 'Importa da CSV',
        properties: ['openFile' as const],
        filters: [{ name: 'File CSV', extensions: ['csv', 'txt'] }],
      };
      const r = win
        ? await dialog.showOpenDialog(win, options)
        : await dialog.showOpenDialog(options);
      const file = r.filePaths[0];
      if (r.canceled || !file) return null;
      const stat = await fs.stat(file);
      if (stat.size > MAX_CSV_BYTES) throw new Error('File troppo grande (massimo 10 MB).');
      return { name: path.basename(file), text: await fs.readFile(file, 'utf8') };
    },
    async saveCsv(defaultName, text) {
      const win = getWindow();
      const options = {
        title: 'Salva il modello CSV',
        defaultPath: defaultName,
        filters: [{ name: 'File CSV', extensions: ['csv'] }],
      };
      const r = win
        ? await dialog.showSaveDialog(win, options)
        : await dialog.showSaveDialog(options);
      if (r.canceled || !r.filePath) return false;
      // Il testo del modello inizia già con il BOM UTF-8 (Excel legge bene le lettere accentate).
      await fs.writeFile(r.filePath, text, 'utf8');
      return true;
    },
    openTemplate: (text) => openTemplateFile(templateDir(), text, (f) => shell.openPath(f)),
    async saveBackup(defaultName, bytes) {
      const win = getWindow();
      const options = {
        title: 'Salva il backup cifrato',
        defaultPath: path.join(app.getPath('documents'), defaultName),
        buttonLabel: 'Salva backup',
        filters: [{ name: 'Backup ApexVault Advance', extensions: [BACKUP_EXTENSION] }],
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
          throw new Error('Il file scritto non coincide: controlla la cartella di destinazione.');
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
        title: 'Scegli il backup da ripristinare',
        properties: ['openFile' as const],
        filters: [
          { name: 'Backup ApexVault Advance', extensions: [BACKUP_EXTENSION] },
          { name: 'Tutti i file', extensions: ['*'] },
        ],
      };
      const r = win
        ? await dialog.showOpenDialog(win, options)
        : await dialog.showOpenDialog(options);
      const file = r.filePaths[0];
      if (r.canceled || !file) return null;
      const stat = await fs.stat(file);
      if (stat.size > MAX_BACKUP_BYTES) throw new Error('File troppo grande.');
      return { name: path.basename(file), bytes: new Uint8Array(await fs.readFile(file)) };
    },
    async openWebSearch(text) {
      const q = text.replace(/\s+/g, ' ').trim().slice(0, 200);
      if (!q) return;
      await shell.openExternal(`https://duckduckgo.com/?q=${encodeURIComponent(q)}`);
    },
  };
}
