/**
 * Dove si apre il salvataggio dei backup. Senza dipendenze da Electron: si può testare.
 * - nessuna cartella scelta → Download di Windows;
 * - cartella scelta ma sparita (disco rimosso…) → l'ultima cartella disponibile, risalendo i livelli.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';

export interface BackupStart {
  /** Cartella da cui far partire la finestra di salvataggio. */
  dir: string;
  /** Se la cartella predefinita non esiste più: il suo percorso (da mostrare all'utente). */
  missing: string | null;
}

/** Un percorso di rete non raggiungibile può far attendere Windows a lungo: oltre il limite lo si considera assente. */
export const REACHABLE_TIMEOUT_MS = 4000;

export function withTimeout<T>(p: Promise<T>, ms: number, onTimeout: T): Promise<T> {
  return new Promise<T>((resolve) => {
    const t = setTimeout(() => resolve(onTimeout), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      () => {
        clearTimeout(t);
        resolve(onTimeout);
      },
    );
  });
}

export const isDirectory = (p: string): Promise<boolean> =>
  withTimeout(
    fs.stat(p).then((s) => s.isDirectory()),
    REACHABLE_TIMEOUT_MS,
    false,
  );

export async function resolveBackupStart(
  configured: string,
  downloads: string,
  exists: (p: string) => Promise<boolean> = isDirectory,
): Promise<BackupStart> {
  if (configured === '') return { dir: downloads, missing: null };
  if (await exists(configured)) return { dir: configured, missing: null };
  let p = configured;
  for (;;) {
    const parent = path.dirname(p);
    if (parent === p) break; // radice raggiunta (o unità non più presente)
    p = parent;
    if (await exists(p)) return { dir: p, missing: configured };
  }
  return { dir: downloads, missing: configured };
}
