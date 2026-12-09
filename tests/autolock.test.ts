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
    expect(await svc.updateSettings({ autoLockSeconds: 60 })).toMatchObject({
      autoLockSeconds: 60,
    });
    expect(settings.saved).toMatchObject({ autoLockSeconds: 60 });
    vi.advanceTimersByTime(MIN);
    expect(onLocked).toHaveBeenCalledTimes(1);
  });

  it('il valore salvato viene letto al successivo sblocco', async () => {
    const settings = memSettings({ autoLockSeconds: 120 });
    const { svc, onLocked } = await ready(make({ settings }));
    vi.advanceTimersByTime(2 * MIN - 1);
    expect(onLocked).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onLocked).toHaveBeenCalledTimes(1);
    await expect(svc.getStatus()).resolves.toMatchObject({ phase: 'locked' });
  });

  it('valori non validi rifiutati; impostazioni salvate corrotte -> default', async () => {
    const { svc } = await ready(make({ settings: memSettings({ autoLockSeconds: 'tanti' }) }));
    expect(svc.getSettings().autoLockSeconds).toBe(300);
    for (const bad of [-1, 45, 600, 1.5, NaN, '60' as unknown as number]) {
      await expect(svc.updateSettings({ autoLockSeconds: bad })).rejects.toMatchObject({
        code: 'INVALID_INPUT',
      });
    }
    expect(mergeSettings(DEFAULT_SETTINGS, { autoLockSeconds: 30 }).autoLockSeconds).toBe(30);
    expect(safeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it('da bloccato non si possono modificare (non si può indebolire il blocco)', async () => {
    const { svc } = await ready();
    svc.lock();
    await expect(svc.updateSettings({ autoLockSeconds: 30 })).rejects.toMatchObject({
      code: 'LOCKED',
    });
  });
});

describe('blocco a tempo: opzioni 30 s / 1 / 2 / 5 min / Mai, minimizzazione', () => {
  it('ogni opzione blocca esattamente alla scadenza', async () => {
    for (const secs of [30, 60, 120, 300]) {
      const { svc, onLocked } = await ready(
        make({ settings: memSettings({ autoLockSeconds: secs }) }),
      );
      vi.advanceTimersByTime(secs * 1000 - 1);
      expect(onLocked).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(onLocked).toHaveBeenCalledTimes(1);
      expect((await svc.getStatus()).phase).toBe('locked');
    }
  });

  it('reset del timer a ogni interazione, anche ripetuta (30 s)', async () => {
    const { svc, onLocked } = await ready(make({ settings: memSettings({ autoLockSeconds: 30 }) }));
    for (let i = 0; i < 10; i++) {
      vi.advanceTimersByTime(29_000);
      svc.activity();
    }
    expect(onLocked).not.toHaveBeenCalled();
    vi.advanceTimersByTime(30_000);
    expect(onLocked).toHaveBeenCalledTimes(1);
  });

  it('"Mai": nessun blocco a tempo, anche dopo ore; il blocco manuale funziona', async () => {
    const { svc, onLocked } = await ready(make({ settings: memSettings({ autoLockSeconds: 0 }) }));
    vi.advanceTimersByTime(24 * 60 * MIN);
    svc.activity();
    vi.advanceTimersByTime(24 * 60 * MIN);
    expect(onLocked).not.toHaveBeenCalled();
    expect((await svc.getStatus()).phase).toBe('unlocked');
    svc.lock();
    expect((await svc.getStatus()).phase).toBe('locked');
  });

  it("cambiare l'opzione riarma il timer subito; passare a «Mai» lo ferma", async () => {
    const { svc, onLocked } = await ready();
    await svc.updateSettings({ autoLockSeconds: 30 });
    vi.advanceTimersByTime(30_000);
    expect(onLocked).toHaveBeenCalledTimes(1);
    await svc.unlock(PW);
    await svc.updateSettings({ autoLockSeconds: 0 });
    vi.advanceTimersByTime(60 * MIN);
    expect(onLocked).toHaveBeenCalledTimes(1);
  });

  it('finestra minimizzata: il timer continua e a scadenza blocca', async () => {
    const { svc, onLocked } = await ready(make({ settings: memSettings({ autoLockSeconds: 60 }) }));
    svc.windowMinimized(); // opzione spenta: non succede nulla...
    expect((await svc.getStatus()).phase).toBe('unlocked');
    vi.advanceTimersByTime(59_000);
    expect(onLocked).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1_000); // ...ma il timer arriva comunque a zero
    expect(onLocked).toHaveBeenCalledTimes(1);
    expect((await svc.getStatus()).phase).toBe('locked');
  });

  it('"blocca alla minimizzazione": attiva = blocco immediato; spenta = nessun blocco', async () => {
    const on = await ready(make({ settings: memSettings({ lockOnMinimize: true }) }));
    on.svc.windowMinimized();
    expect(on.onLocked).toHaveBeenCalledTimes(1);
    expect((await on.svc.getStatus()).phase).toBe('locked');
    on.svc.windowMinimized(); // già bloccato: nessuna seconda notifica
    expect(on.onLocked).toHaveBeenCalledTimes(1);
    const off = await ready(make());
    expect(off.svc.getSettings().lockOnMinimize).toBe(false);
    off.svc.windowMinimized();
    expect((await off.svc.getStatus()).phase).toBe('unlocked');
  });

  it("l'opzione di minimizzazione si salva, si applica subito e si rilegge", async () => {
    const settings = memSettings();
    const a = await ready(make({ settings }));
    await a.svc.updateSettings({ lockOnMinimize: true });
    expect(settings.saved).toMatchObject({ lockOnMinimize: true });
    a.svc.windowMinimized();
    expect((await a.svc.getStatus()).phase).toBe('locked');
    await a.svc.unlock(PW); // rilegge dal "file"
    expect(a.svc.getSettings().lockOnMinimize).toBe(true);
    await expect(
      a.svc.updateSettings({ lockOnMinimize: 'si' as unknown as boolean }),
    ).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    });
  });

  it('blocco manuale invariato: istantaneo, senza notifica, azzera lo stato', async () => {
    const { svc, onLocked } = await ready(
      make({ settings: memSettings({ lockOnMinimize: true }) }),
    );
    svc.lock();
    expect(onLocked).not.toHaveBeenCalled();
    expect(() => svc.listEntries()).toThrow(/bloccato/);
    svc.windowMinimized(); // da bloccato non fa nulla
    expect(onLocked).not.toHaveBeenCalled();
  });

  it("migrazione dalle vecchie impostazioni in minuti: mai un'attesa più lunga di prima", () => {
    const mig = (m: number) => safeSettings({ autoLockMinutes: m }).autoLockSeconds;
    expect([1, 2, 3, 5, 15, 120].map(mig)).toEqual([60, 120, 120, 300, 300, 300]);
    expect(safeSettings({ autoLockMinutes: 1, autoLockSeconds: 30 }).autoLockSeconds).toBe(30);
    expect(safeSettings({ autoLockMinutes: 1 })).not.toHaveProperty('autoLockMinutes');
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
    await store.save(DEFAULT_SETTINGS);
    expect(await store.load()).toEqual(DEFAULT_SETTINGS);
    expect(await getCredentialName(dir)).toBe(name);
    expect(name).toMatch(/^vaultpersonale-[0-9a-f]{32}$/);
    expect(JSON.parse(await readFile(path.join(dir, 'config.json'), 'utf8')).settings).toEqual(
      DEFAULT_SETTINGS,
    );
  });

  it('config.json illeggibile: si riparte dai default senza errori', async () => {
    await writeFile(path.join(dir, 'config.json'), '{non json');
    expect(await new FileSettingsStore(dir).load()).toBeUndefined();
  });
});
