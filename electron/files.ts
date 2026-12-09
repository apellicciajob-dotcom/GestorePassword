/** Finestre di selezione file e apertura del browser: tutto nel processo main, mai nel renderer. */
import { dialog, shell, type BrowserWindow } from 'electron';
import { promises as fs } from 'node:fs';
import path from 'node:path';

const BOM = String.fromCharCode(0xfeff);
export const MAX_CSV_BYTES = 10 * 1024 * 1024;

export interface FilePort {
  /** Selettore di un CSV; null se l'utente annulla. */
  pickCsv(): Promise<{ name: string; text: string } | null>;
  /** Salvataggio di un CSV; false se l'utente annulla. */
  saveCsv(defaultName: string, text: string): Promise<boolean>;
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
      // BOM UTF-8: Excel legge correttamente le lettere accentate.
      await fs.writeFile(r.filePath, BOM + text, 'utf8');
      return true;
    },
    async openWebSearch(text) {
      const q = text.replace(/\s+/g, ' ').trim().slice(0, 200);
      if (!q) return;
      await shell.openExternal(`https://duckduckgo.com/?q=${encodeURIComponent(q)}`);
    },
  };
}
