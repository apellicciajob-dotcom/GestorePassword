/** Adapter di storage per desktop: un file nella cartella dati dell'app, con scrittura atomica. */
import { constants as fsConstants, promises as fs } from 'node:fs';
import path from 'node:path';
import type { VaultStorage } from '../../core';

export class FileVaultStorage implements VaultStorage {
  private readonly file: string;

  constructor(dataDir: string, fileName = 'vault.enc') {
    this.file = path.join(dataDir, fileName);
  }

  async read(): Promise<Uint8Array | null> {
    try {
      return new Uint8Array(await fs.readFile(this.file));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw e;
    }
  }

  /** Copia di sicurezza etichettata (es. prima di una migrazione di formato). Non sovrascrive. */
  async snapshot(label: string): Promise<void> {
    if (!/^[a-z0-9-]{1,32}$/.test(label)) throw new Error('Etichetta non valida');
    try {
      await fs.copyFile(this.file, `${this.file}.${label}.bak`, fsConstants.COPYFILE_EXCL);
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code;
      if (code !== 'ENOENT' && code !== 'EEXIST') throw e;
    }
  }

  /**
   * Scrittura atomica: scrive su un file temporaneo, lo forza su disco, conserva la versione
   * precedente come `.bak` e poi rinomina. Un crash a metà non lascia mai un vault a pezzi.
   */
  async write(data: Uint8Array): Promise<void> {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    const handle = await fs.open(tmp, 'w');
    try {
      await handle.writeFile(data);
      await handle.sync();
    } finally {
      await handle.close();
    }
    try {
      await fs.copyFile(this.file, `${this.file}.bak`);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
    }
    await fs.rename(tmp, this.file);
  }
}
