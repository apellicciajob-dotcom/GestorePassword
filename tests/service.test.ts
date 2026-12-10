import { describe, expect, it, vi } from 'vitest';
import { randomBytes } from 'node:crypto';
import { VaultService, type ClipboardPort } from '../electron/vault-service';
import { AppError } from '../electron/errors';
import type { SecondFactorProvider, VaultStorage } from '../core';

const PW = 'Correct-Horse-Battery-2026!';

function memStorage(): VaultStorage & { bytes: Uint8Array | null; writes: number } {
  return {
    bytes: null,
    writes: 0,
    async read() {
      return this.bytes ? new Uint8Array(this.bytes) : null;
    },
    async write(d) {
      this.bytes = new Uint8Array(d);
      this.writes++;
    },
  };
}
const noFactor: SecondFactorProvider = {
  getStatus: async () => ({ available: false, reason: 'off' }),
  enroll: async () => {
    throw new Error('non deve essere chiamato');
  },
  deriveSecret: async () => {
    throw new Error('non deve essere chiamato');
  },
  remove: async () => {},
};
function fakeFactor(): SecondFactorProvider {
  const secret = new Uint8Array(randomBytes(32));
  return {
    getStatus: async () => ({ available: true, kind: 'biometric' }),
    enroll: async () => {},
    deriveSecret: async () => new Uint8Array(secret),
    remove: async () => {},
  };
}
function fakeClipboard(): ClipboardPort & { text: string } {
  return {
    text: '',
    writeText(t) {
      this.text = t;
    },
    readText() {
      return this.text;
    },
  };
}
function make(
  storage = memStorage(),
  secondFactor = noFactor,
  clipboard = fakeClipboard(),
  now = () => 1000,
) {
  return {
    storage,
    clipboard,
    svc: new VaultService({
      storage,
      secondFactor,
      clipboard,
      kdfN: 2 ** 15,
      clipboardClearSeconds: 30,
      now,
    }),
  };
}
async function ready(ctx = make()) {
  await ctx.svc.beginSetup(PW);
  await ctx.svc.confirmSetup();
  return ctx;
}
const entry = {
  type: 'login' as const,
  name: 'Gmail',
  fields: { url: 'https://mail.google.com', username: 'io@x.it', password: 'S3gr3ta!' },
};

describe('VaultService: primo avvio', () => {
  it('stato iniziale = setup; niente su disco finché non si conferma la recovery key', async () => {
    const { svc, storage } = make();
    expect((await svc.getStatus()).phase).toBe('setup');
    const { recoveryKey } = await svc.beginSetup(PW);
    expect(recoveryKey).toMatch(/^([0-9A-Z]{4}-){12}[0-9A-Z]{4}$/);
    expect(storage.bytes).toBeNull();
    await svc.confirmSetup();
    expect(storage.bytes).not.toBeNull();
    expect((await svc.getStatus()).phase).toBe('unlocked');
  });

  it('annullare la configurazione non scrive nulla', async () => {
    const { svc, storage } = make();
    await svc.beginSetup(PW);
    svc.cancelSetup();
    expect(storage.bytes).toBeNull();
    await expect(svc.confirmSetup()).rejects.toMatchObject({ code: 'WRONG_STATE' });
  });

  it('rifiuta master password corte o prevedibili', async () => {
    const { svc } = make();
    await expect(svc.beginSetup('corta')).rejects.toMatchObject({ code: 'WEAK_PASSWORD' });
    await expect(svc.beginSetup('abcdefghijkl')).rejects.toMatchObject({ code: 'WEAK_PASSWORD' });
  });

  it('modalità degradata: lo stato dichiara "Secondo fattore non attivo"', async () => {
    const st = await make().svc.getStatus();
    expect(st.secondFactor).toEqual({
      active: false,
      message: 'Secondo fattore non attivo - Sicurezza ridotta',
    });
  });
});

describe('VaultService: sblocco e blocco', () => {
  it('blocca, sblocca con la master password giusta e rifiuta quella sbagliata', async () => {
    const ctx = await ready();
    await ctx.svc.addEntry(entry);
    ctx.svc.lock();
    expect((await ctx.svc.getStatus()).phase).toBe('locked');
    expect(() => ctx.svc.listEntries()).toThrow(AppError);
    await expect(ctx.svc.unlock('sbagliata-sbagliata')).rejects.toMatchObject({
      code: 'BAD_PASSWORD',
    });
    await ctx.svc.unlock(PW);
    expect(ctx.svc.listEntries().map((e) => e.name)).toEqual(['Gmail']);
  });

  it('i dati persistono: un nuovo servizio sullo stesso storage li rilegge', async () => {
    const ctx = await ready();
    await ctx.svc.addEntry(entry);
    const again = make(ctx.storage).svc;
    expect((await again.getStatus()).phase).toBe('locked');
    await again.unlock(PW);
    expect(again.revealField(again.listEntries()[0].id, 'password')).toBe('S3gr3ta!');
  });

  it("dopo 3 errori scatta l'attesa crescente, poi si riprova", async () => {
    let t = 1000;
    const ctx = await ready(make(memStorage(), noFactor, fakeClipboard(), () => t));
    ctx.svc.lock();
    for (let i = 0; i < 4; i++)
      await expect(ctx.svc.unlock('errata-errata-1')).rejects.toMatchObject({
        code: 'BAD_PASSWORD',
      });
    await expect(ctx.svc.unlock(PW)).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    t += 5000;
    await ctx.svc.unlock(PW);
  });

  it('recovery key: serve la master password e sblocca', async () => {
    const ctx = make();
    const { recoveryKey } = await ctx.svc.beginSetup(PW);
    await ctx.svc.confirmSetup();
    await ctx.svc.addEntry(entry);
    ctx.svc.lock();
    await expect(
      ctx.svc.unlockWithRecovery('sbagliata-sbagliata', recoveryKey),
    ).rejects.toMatchObject({ code: 'BAD_PASSWORD' });
    await expect(ctx.svc.unlockWithRecovery(PW, 'AAAA-BBBB')).rejects.toMatchObject({
      code: 'BAD_SECOND_FACTOR',
    });
    await ctx.svc.unlockWithRecovery(PW, recoveryKey);
    expect(ctx.svc.listEntries()).toHaveLength(1);
  });

  it('con secondo fattore attivo: la password da sola non basta, serve il dispositivo', async () => {
    const factor = fakeFactor();
    const ctx = await ready(make(memStorage(), factor));
    expect((await ctx.svc.getStatus()).secondFactor.active).toBe(true);
    ctx.svc.lock();
    await ctx.svc.unlock(PW); // il fattore fittizio risponde
    ctx.svc.lock();
    const other = make(ctx.storage, { ...fakeFactor() }); // altro dispositivo: segreto diverso
    await expect(other.svc.unlock(PW)).rejects.toMatchObject({ code: 'BAD_SECOND_FACTOR' });
    const degraded = make(ctx.storage, noFactor); // fattore non disponibile
    await expect(degraded.svc.unlock(PW)).rejects.toMatchObject({
      code: 'SECOND_FACTOR_UNAVAILABLE',
    });
  });
});

describe('VaultService: voci', () => {
  it('aggiungi, cerca, modifica, elimina; ogni modifica è su disco', async () => {
    const ctx = await ready();
    const { svc, storage } = ctx;
    const a = await svc.addEntry(entry);
    await svc.addEntry({
      type: 'login',
      name: 'Amazon',
      fields: { username: 'mario', password: 'x' },
    });
    expect(svc.listEntries().map((e) => e.name)).toEqual(['Amazon', 'Gmail']);
    await svc.updateEntry(a.id, { ...entry, name: 'Google Mail' });
    expect(svc.listEntries().map((e) => e.name)).toEqual(['Amazon', 'Google Mail']);
    await svc.deleteEntry(a.id);
    expect(svc.listEntries()).toHaveLength(1);
    expect(() => svc.getEntry(a.id)).toThrow(/non trovata/);
    const text = Buffer.from(storage.bytes!).toString('utf8');
    expect(text).not.toContain('Amazon');
    expect(text).not.toContain('mario');
  });

  it('il riassunto non contiene password né note', async () => {
    const ctx = await ready();
    await ctx.svc.addEntry({ ...entry, fields: { ...entry.fields, note: 'segreto' } });
    expect(Object.keys(ctx.svc.listEntries()[0]).sort()).toEqual([
      'expiresAt',
      'icon',
      'id',
      'missingUrl',
      'name',
      'searchText',
      'searchUrl',
      'searchUsername',
      'subtitle',
      'type',
      'updatedAt',
    ]);
    expect(JSON.stringify(ctx.svc.listEntries())).not.toMatch(/S3gr3ta|segreto/);
  });

  it('input non valido rifiutato senza toccare il disco', async () => {
    const ctx = await ready();
    const writes = ctx.storage.writes;
    await expect(
      ctx.svc.addEntry({ type: 'login', name: '', fields: { username: 'u', password: 'p' } }),
    ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    expect(ctx.storage.writes).toBe(writes);
  });

  it('se la scrittura fallisce lo stato in memoria non cambia', async () => {
    const ctx = await ready();
    ctx.storage.write = async () => {
      throw new Error('disco pieno');
    };
    await expect(ctx.svc.addEntry(entry)).rejects.toThrow();
    expect(ctx.svc.listEntries()).toHaveLength(0);
  });
});

describe('VaultService: appunti', () => {
  it('copia username/password e svuota dopo il timeout solo se invariati', async () => {
    vi.useFakeTimers();
    const ctx = await ready();
    const e = await ctx.svc.addEntry(entry);
    expect(ctx.svc.copyField(e.id, 'password').clearsInSeconds).toBe(30);
    expect(ctx.clipboard.text).toBe('S3gr3ta!');
    vi.advanceTimersByTime(30_000);
    expect(ctx.clipboard.text).toBe('');
    ctx.svc.copyField(e.id, 'username');
    ctx.clipboard.text = "altro contenuto dell'utente";
    vi.advanceTimersByTime(30_000);
    expect(ctx.clipboard.text).toBe("altro contenuto dell'utente");
    vi.useRealTimers();
  });

  it('il blocco svuota gli appunti', async () => {
    const ctx = await ready();
    const e = await ctx.svc.addEntry(entry);
    ctx.svc.copyField(e.id, 'password');
    ctx.svc.lock();
    expect(ctx.clipboard.text).toBe('');
  });
});

describe('VaultService: cambio della master password', () => {
  const NEW_PW = 'Totally-Different-Phrase-2027#';

  it('con la vecchia password giusta cambia la password e conserva i dati', async () => {
    const ctx = await ready();
    await ctx.svc.addEntry(entry);
    await ctx.svc.changeMasterPassword(PW, NEW_PW);
    ctx.svc.lock();
    await expect(ctx.svc.unlock(PW)).rejects.toMatchObject({ code: 'BAD_PASSWORD' });
    await ctx.svc.unlock(NEW_PW);
    expect(ctx.svc.listEntries().map((e) => e.name)).toEqual(['Gmail']);
  });

  it('rifiuta la vecchia password sbagliata senza toccare il file', async () => {
    const ctx = await ready();
    const before = new Uint8Array(ctx.storage.bytes!);
    await expect(ctx.svc.changeMasterPassword('sbagliata-sbagliata', NEW_PW)).rejects.toMatchObject(
      { code: 'BAD_PASSWORD' },
    );
    expect(Buffer.from(ctx.storage.bytes!).equals(Buffer.from(before))).toBe(true);
  });

  it('rifiuta una nuova password debole o uguale alla vecchia', async () => {
    const ctx = await ready();
    await expect(ctx.svc.changeMasterPassword(PW, 'corta')).rejects.toMatchObject({
      code: 'WEAK_PASSWORD',
    });
    await expect(ctx.svc.changeMasterPassword(PW, PW)).rejects.toMatchObject({
      code: 'INVALID_INPUT',
    });
  });

  it('serve il vault sbloccato', async () => {
    const ctx = await ready();
    ctx.svc.lock();
    await expect(ctx.svc.changeMasterPassword(PW, NEW_PW)).rejects.toMatchObject({
      code: 'LOCKED',
    });
  });
});
