/** Configurazione locale NON sensibile (config.json nella cartella dati): impostazioni e nome credenziale. */
import { randomBytes } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { Settings } from '../core';
import type { SettingsStore } from './vault-service';

/**
 * Nome STORICO della cartella dati (%APPDATA%\VaultPersonale). L'app si chiama ApexCore Password Manager, ma la
 * cartella resta questa finché non ci sarà una migrazione: così il vault esistente continua a funzionare.
 */
export const LEGACY_DATA_DIR_NAME = 'VaultPersonale';

/** Cartella dati fissa, indipendente dal nome del prodotto. */
export const legacyUserDataDir = (appData: string): string =>
  path.join(appData, LEGACY_DATA_DIR_NAME);

interface Config {
  /** Nome casuale della credenziale Windows Hello di questa installazione. */
  credentialName?: string;
  settings?: unknown;
}

const fileOf = (dir: string) => path.join(dir, 'config.json');

async function read(dir: string): Promise<Config> {
  try {
    const parsed = JSON.parse(await fs.readFile(fileOf(dir), 'utf8')) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Config) : {};
  } catch {
    return {}; // assente o illeggibile: si riparte dai valori predefiniti
  }
}

/** Scrittura atomica (file temporaneo + rinomina). */
async function write(dir: string, cfg: Config): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
  const tmp = `${fileOf(dir)}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(cfg, null, 2));
  await fs.rename(tmp, fileOf(dir));
}

export async function getCredentialName(dir: string): Promise<string> {
  const cfg = await read(dir);
  if (!cfg.credentialName) {
    cfg.credentialName = `vaultpersonale-${randomBytes(16).toString('hex')}`;
    await write(dir, cfg);
  }
  return cfg.credentialName;
}

export class FileSettingsStore implements SettingsStore {
  constructor(private readonly dir: string) {}

  async load(): Promise<unknown> {
    return (await read(this.dir)).settings;
  }

  async save(settings: Settings): Promise<void> {
    const cfg = await read(this.dir);
    await write(this.dir, { ...cfg, settings });
  }
}
