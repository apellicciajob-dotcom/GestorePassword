import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  DEFAULT_SETTINGS,
  mergeSettings,
  safeSettings,
  type SecondFactorProvider,
  type VaultStorage,
} from '../core';
import { FileSettingsStore, getCredentialName } from '../electron/config';
import { VaultService, type SettingsStore } from '../electron/vault-service';

const PW = 'Correct-Horse-Battery-2026!';
const MIN = 60_000;

const noFactor: SecondFactorProvider = {
  getStatus: async () => ({ available: false, reason: 'off' }),
  enroll: async () => {},
  deriveSecret: async () => new Uint8Array(),
  remove: async () => {},
};
function memStorage(): VaultStorage & { bytes: Uint8Array | null } {
  return {
    bytes: null,
    async read() {
      return this.bytes ? new Uint8Array(this.bytes) : null;
    },
    async write(d) {
      this.bytes = new Uint8Array(d);
    },
  };
}
function memSettings(initial: unknown = undefined): SettingsStore & { saved: unknown } {
  return {
    saved: initial,
    async load() {
      return this.saved;
    },
    async save(s) {
      this.saved = s;
    },
  };
}
function make(opts: { settings?: SettingsStore; storage?: VaultStorage } = {}) {
  const clip = {
    text: '',
    writeText(t: string) {
      this.text = t;
    },
    readText() {
      return this.text;
    },
  };
  const onLocked = vi.fn();
  const svc = new VaultService({
    storage: opts.storage ?? memStorage(),
    secondFactor: noFactor,
    clipboard: clip,
    settings: opts.settings ?? memSettings(),
    onLocked,
    kdfN: 2 ** 15,
  });
  return { svc, clip, onLocked };
}
async function ready(ctx = make()) {
  await ctx.svc.beginSetup(PW);
  await ctx.svc.confirmSetup();
  return ctx;
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('blocco automatico per inattività', () => {
  it("di default si blocca dopo 5 minuti, avvisa l'interfaccia e azzera lo stato", async () => {
    const { svc, onLocked, clip } = await ready();
    const e = await svc.addEntry({
      type: 'login',
      name: 'Gmail',
      fields: { username: 'u', password: 'segreta' },
    });
    svc.copyField(e.id, 'password');
    vi.advanceTimersByTime(5 * MIN - 1);
    expect(onLocked).not.toHaveBeenCalled();
    expect((await svc.getStatus()).phase).toBe('unlocked');
    vi.advanceTimersByTime(1);
    expect(onLocked).toHaveBeenCalledTimes(1);
    expect((await svc.getStatus()).phase).toBe('locked');
    expect(() => svc.listEntries()).toThrow(/bloccato/);
    expect(() => svc.getEntry(e.id)).toThrow(/bloccato/);
    expect(() => svc.getSettings()).toThrow(/bloccato/);
    expect(clip.text).toBe(''); // anche gli appunti vengono svuotati
  });

  it("l'attività azzera il conto alla rovescia", async () => {
    const { svc, onLocked } = await ready();
    vi.advanceTimersByTime(4 * MIN);
    svc.activity();
    vi.advanceTimersByTime(4 * MIN);
    expect(onLocked).not.toHaveBeenCalled();
    svc.activity();
    vi.advanceTimersByTime(5 * MIN);
    expect(onLocked).toHaveBeenCalledTimes(1);
  });

  it('dopo il blocco automatico servono di nuovo le credenziali; i dati sono salvi', async () => {
    const storage = memStorage();
    const { svc } = await ready(make({ storage }));
    await svc.addEntry({ type: 'login', name: 'Gmail', fields: { username: 'u', password: 'p' } });
    vi.advanceTimersByTime(5 * MIN);
    await expect(svc.unlock('sbagliata-sbagliata-1')).rejects.toMatchObject({
      code: 'BAD_PASSWORD',
    });
    await svc.unlock(PW);
    expect(svc.listEntries()).toHaveLength(1);
  });

  it('un blocco non ripetuto: da bloccato nessun timer e nessuna notifica', async () => {
    const { svc, onLocked } = await ready();
    svc.lock(); // manuale: non invoca onLocked (l'interfaccia lo sa già)
    svc.activity();
    vi.advanceTimersByTime(60 * MIN);
    expect(onLocked).not.toHaveBeenCalled();
  });

  it('blocco di sistema (schermo bloccato/sospensione) = lockAutomatically', async () => {
    const { svc, onLocked } = await ready();
    svc.lockAutomatically();
    expect(onLocked).toHaveBeenCalledTimes(1);
    svc.lockAutomatically(); // già bloccato: nessuna seconda notifica
    expect(onLocked).toHaveBeenCalledTimes(1);
  });

  it('se il vault si blocca durante un salvataggio, il contenuto non rientra in memoria', async () => {
    const storage = memStorage();
    const ctx = await ready(make({ storage }));
    const realWrite = storage.write.bind(storage);
    storage.write = async (d) => {
      ctx.svc.lock(); // blocco a metà scrittura
      await realWrite(d);
    };
    await ctx.svc.addEntry({
      type: 'login',
      name: 'Gmail',
      fields: { username: 'u', password: 'p' },
    });
    expect((await ctx.svc.getStatus()).phase).toBe('locked');
    expect(() => ctx.svc.listEntries()).toThrow(/bloccato/);
  });
});

describe('impostazioni', () => {
  it('default 5 minuti; la modifica si applica subito e viene salvata', async () => {
    const settings = memSettings();
    const { svc, onLocked } = await ready(make({ settings }));
    expect(svc.getSettings()).toEqual(DEFAULT_SETTINGS);
    expect(await svc.updateSettings({ autoLockMinutes: 1 })).toMatchObject({ autoLockMinutes: 1 });
    expect(settings.saved).toMatchObject({ autoLockMinutes: 1 });
    vi.advanceTimersByTime(MIN);
    expect(onLocked).toHaveBeenCalledTimes(1);
  });

  it('il valore salvato viene letto al successivo sblocco', async () => {
    const settings = memSettings({ autoLockMinutes: 2 });
    const { svc, onLocked } = await ready(make({ settings }));
    vi.advanceTimersByTime(2 * MIN - 1);
    expect(onLocked).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onLocked).toHaveBeenCalledTimes(1);
    await expect(svc.getStatus()).resolves.toMatchObject({ phase: 'locked' });
  });

  it('valori non validi rifiutati; impostazioni salvate corrotte -> default', async () => {
    const { svc } = await ready(make({ settings: memSettings({ autoLockMinutes: 'tanti' }) }));
    expect(svc.getSettings().autoLockMinutes).toBe(5);
    for (const bad of [0, -1, 121, 1.5, NaN, '5' as unknown as number]) {
      await expect(svc.updateSettings({ autoLockMinutes: bad })).rejects.toMatchObject({
        code: 'INVALID_INPUT',
      });
    }
    expect(mergeSettings(DEFAULT_SETTINGS, { autoLockMinutes: 120 }).autoLockMinutes).toBe(120);
    expect(safeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it('da bloccato non si possono modificare (non si può indebolire il blocco)', async () => {
    const { svc } = await ready();
    svc.lock();
    await expect(svc.updateSettings({ autoLockMinutes: 120 })).rejects.toMatchObject({
      code: 'LOCKED',
    });
  });
});

describe('config.json (impostazioni su file)', () => {
  let dir: string;
  beforeEach(async () => {
    vi.useRealTimers();
    dir = await mkdtemp(path.join(tmpdir(), 'vp-cfg-'));
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('salva e rilegge; non perde il nome della credenziale', async () => {
    const store = new FileSettingsStore(dir);
    expect(await store.load()).toBeUndefined();
    const name = await getCredentialName(dir);
    await store.save({ autoLockMinutes: 15, expiryWarningDays: 30, lockShortcut: 'Ctrl+Alt+L' });
    expect(await store.load()).toEqual({
      autoLockMinutes: 15,
      expiryWarningDays: 30,
      lockShortcut: 'Ctrl+Alt+L',
    });
    expect(await getCredentialName(dir)).toBe(name);
    expect(name).toMatch(/^vaultpersonale-[0-9a-f]{32}$/);
    expect(JSON.parse(await readFile(path.join(dir, 'config.json'), 'utf8')).settings).toEqual({
      autoLockMinutes: 15,
      expiryWarningDays: 30,
      lockShortcut: 'Ctrl+Alt+L',
    });
  });

  it('config.json illeggibile: si riparte dai default senza errori', async () => {
    await writeFile(path.join(dir, 'config.json'), '{non json');
    expect(await new FileSettingsStore(dir).load()).toBeUndefined();
  });
});
