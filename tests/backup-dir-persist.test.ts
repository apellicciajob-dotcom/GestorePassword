import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, mergeSettings, safeSettings } from '../core';
import { withTimeout, resolveBackupStart } from '../electron/backup-dir';
import { FileSettingsStore } from '../electron/config';

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'vp-cfg-'));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

const BS = String.fromCharCode(92);
const NAS = `${BS}${BS}nas${BS}backup${BS}ApexVault`;

describe('la cartella dei backup non si perde', () => {
  it('salvata in config.json e riletta identica al riavvio', async () => {
    const store = new FileSettingsStore(dir);
    await store.save(mergeSettings(DEFAULT_SETTINGS, { backupDir: NAS }));
    expect(safeSettings(await new FileSettingsStore(dir).load()).backupDir).toBe(NAS);
  });
  it('un NAS irraggiungibile NON modifica la preferenza salvata', async () => {
    const store = new FileSettingsStore(dir);
    await store.save(mergeSettings(DEFAULT_SETTINGS, { backupDir: NAS }));
    const start = await resolveBackupStart(NAS, 'C:/Download', async () => false);
    expect(start.missing).toBe(NAS); // si chiede all'utente, ma...
    expect(safeSettings(await store.load()).backupDir).toBe(NAS); // ...la preferenza resta
  });
  it('cambiare un\u0027altra impostazione non cancella la cartella', () => {
    const s = mergeSettings(DEFAULT_SETTINGS, { backupDir: NAS });
    expect(mergeSettings(s, { autoLockSeconds: 60 }).backupDir).toBe(NAS);
  });
});

describe('percorsi di rete lenti', () => {
  it('oltre il limite di attesa la cartella conta come non raggiungibile', async () => {
    const never = new Promise<boolean>(() => undefined);
    expect(await withTimeout(never, 20, false)).toBe(false);
  });
  it('se risponde in tempo vale la risposta; un errore vale "non raggiungibile"', async () => {
    expect(await withTimeout(Promise.resolve(true), 1000, false)).toBe(true);
    expect(await withTimeout(Promise.reject(new Error('x')), 1000, false)).toBe(false);
  });
});
