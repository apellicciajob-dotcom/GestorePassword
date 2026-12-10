/**
 * Modello CSV temporaneo: scritto in una cartella temporanea, aperto con il programma predefinito di
 * Windows per i .csv e cancellato alla chiusura dell'app (o all'avvio successivo, se il file era
 * ancora aperto in Excel e quindi bloccato). Nessuna dipendenza da Electron: si può testare.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { tr } from '../core';

export const TEMPLATE_FILE_NAME = 'modello-importazione.csv';
export const TEMPLATE_XLSX_FILE_NAME = 'modello-importazione.xlsx';

export interface TemplateOpenResult {
  opened: boolean;
  path: string;
  /** Se non si è aperto: perché, in italiano. */
  message?: string;
}

/** Scrive il modello (testo o byte) in `dir` (creata se manca) e lo apre con `open` (come shell.openPath: '' = ok). */
export async function openTemplateFile(
  dir: string,
  content: string | Uint8Array,
  open: (file: string) => Promise<string>,
  fileName: string = TEMPLATE_FILE_NAME,
): Promise<TemplateOpenResult> {
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, fileName);
  await fs.writeFile(file, content);
  let error: string;
  try {
    error = await open(file);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }
  if (error !== '') {
    return {
      opened: false,
      path: file,
      message: tr(
        'Non sono riuscito ad aprire il modello: forse nessun programma è associato a questo tipo di file. Il file si trova qui: {{file}}',
        { file },
      ),
    };
  }
  return { opened: true, path: file };
}

/** Cancella la cartella del modello. Non lancia mai: un file ancora aperto verrà tolto al prossimo avvio. */
export async function cleanTemplateDir(dir: string): Promise<boolean> {
  try {
    await fs.rm(dir, { recursive: true, force: true });
    return true;
  } catch {
    return false;
  }
}
