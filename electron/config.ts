/** Configurazione locale non sensibile (config.json nella cartella dati). */
import { randomBytes } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

interface Config {
  /** Nome casuale della credenziale Windows Hello di questa installazione. */
  credentialName?: string;
}

export async function getCredentialName(dataDir: string): Promise<string> {
  const file = path.join(dataDir, 'config.json');
  let cfg: Config = {};
  try {
    cfg = JSON.parse(await fs.readFile(file, 'utf8')) as Config;
  } catch {
    /* primo avvio o file assente */
  }
  if (!cfg.credentialName) {
    cfg.credentialName = `vaultpersonale-${randomBytes(16).toString('hex')}`;
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(file, JSON.stringify(cfg));
  }
  return cfg.credentialName;
}
