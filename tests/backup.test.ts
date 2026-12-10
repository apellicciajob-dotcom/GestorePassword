import { describe, expect, it } from 'vitest';
import {
  isBackupFile,
  mergeBackup,
  openBackup,
  sealBackup,
  type VaultEntry,
  type VaultStorage,
} from '../core';
import { VaultService } from '../electron/vault-service';

const enc = (s: string) => new TextEncoder().encode(s);
const dec = (b: Uint8Array) => new TextDecoder().decode(b);

describe('formato del backup', () => {
  it('round-trip con la password giusta; il file non contiene il testo in chiaro', async () => {
    const f = await sealBackup(enc('contenuto segretissimo'), 'Pw-Backup-1!', {
      now: 123,
      kdfN: 2 ** 15,
    });
    expect(dec(f)).not.toContain('segretissimo');
    expect(isBackupFile(f)).toBe(true);
    const o = await openBackup(f, 'Pw-Backup-1!');
    expect(dec(o.plaintext)).toBe('contenuto segretissimo');
    expect(o.createdAt).toBe(123);
  });
  it('password errata -> BAD_PASSWORD', async () => {
    const f = await sealBackup(enc('x'), 'giusta-1234', { now: 1, kdfN: 2 ** 15 });
    await expect(openBackup(f, 'sbagliata')).rejects.toMatchObject({ code: 'BAD_PASSWORD' });
    await expect(openBackup(f, '')).rejects.toMatchObject({ code: 'BAD_PASSWORD' });
  });
  it('manomissione di data, parametri KDF o contenuto: non si decifra', async () => {
    const f = await sealBackup(enc('x'), 'giusta-1234', { now: 1000, kdfN: 2 ** 15 });
    const obj = JSON.parse(dec(f));
    const bad = (mut: (o: typeof obj) => void) => {
      const c = structuredClone(obj);
      mut(c);
      return enc(JSON.stringify(c));
    };
    await expect(
      openBackup(
        bad((o) => (o.createdAt = 2000)),
        'giusta-1234',
      ),
    ).rejects.toMatchObject({ code: 'BAD_PASSWORD' });
    await expect(
      openBackup(
        bad((o) => (o.kdf.N = 2 ** 16)),
        'giusta-1234',
      ),
    ).rejects.toMatchObject({ code: 'BAD_PASSWORD' });
    await expect(
      openBackup(
        bad((o) => (o.box.c = o.box.c.replace(/^./, (ch: string) => (ch === 'A' ? 'B' : 'A')))),
        'giusta-1234',
      ),
    ).rejects.toMatchObject({ code: 'BAD_PASSWORD' });
  });
  it('file che non è un backup, versione futura, parametri pericolosi', async () => {
    expect(isBackupFile(enc('ciao'))).toBe(false);
    await expect(openBackup(enc('ciao'), 'x')).rejects.toMatchObject({ code: 'CORRUPT' });
    await expect(openBackup(enc('{"format":"altro"}'), 'x')).rejects.toMatchObject({
      code: 'CORRUPT',
    });
    const f = JSON.parse(dec(await sealBackup(enc('x'), 'pw-123456', { now: 1, kdfN: 2 ** 15 })));
    await expect(
      openBackup(enc(JSON.stringify({ ...f, version: 9 })), 'pw-123456'),
    ).rejects.toMatchObject({ code: 'UNSUPPORTED' });
    f.kdf.N = 2 ** 30; // DoS: costo enorme
    await expect(openBackup(enc(JSON.stringify(f)), 'pw-123456')).rejects.toThrow();
  });
  it('salt e nonce nuovi a ogni backup', async () => {
    const a = JSON.parse(dec(await sealBackup(enc('x'), 'pw-123456', { now: 1, kdfN: 2 ** 15 })));
    const b = JSON.parse(dec(await sealBackup(enc('x'), 'pw-123456', { now: 1, kdfN: 2 ** 15 })));
    expect(a.kdf.salt).not.toBe(b.kdf.salt);
    expect(a.box.n).not.toBe(b.box.n);
  });
});

const E = (id: string, updatedAt: number, deletedAt?: number): VaultEntry => ({
  id,
  type: 'login',
  name: id,
  fields: { password: 'p' },
  createdAt: 0,
  updatedAt,
  deletedAt,
});

describe('unione con il backup', () => {
  it('aggiunge le mancanti, aggiorna solo se più recenti, non elimina nulla', () => {
    const cur = [E('a', 10), E('b', 50), E('solo-attuale', 5)];
    const bak = [E('a', 20), E('b', 40), E('nuova', 1)];
    const m = mergeBackup(cur, bak);
    expect(m).toMatchObject({ added: 1, updated: 1, unchanged: 1 });
    expect(m.entries.map((e) => e.id).sort()).toEqual(['a', 'b', 'nuova', 'solo-attuale']);
    expect(m.entries.find((e) => e.id === 'a')!.updatedAt).toBe(20);
    expect(m.entries.find((e) => e.id === 'b')!.updatedAt).toBe(50);
  });
  it("l'eliminazione (cestino) più recente prevale sulla copia attiva più vecchia", () => {
    const m = mergeBackup([E('a', 10)], [E('a', 10, 99)]);
    expect(m.updated).toBe(1);
    expect(m.entries[0]!.deletedAt).toBe(99);
  });
});

const PW = 'Correct-Horse-Battery-2026!';
function make() {
  let bytes: Uint8Array | null = null;
  const snaps: string[] = [];
  const storage: VaultStorage = {
    read: async () => (bytes ? new Uint8Array(bytes) : null),
    write: async (d) => {
      bytes = new Uint8Array(d);
    },
    snapshot: async (l) => {
      snaps.push(l);
    },
  };
  let t = Date.UTC(2026, 11, 9, 10, 0, 0);
  const svc = new VaultService({
    storage,
    secondFactor: {
      getStatus: async () => ({ available: false, reason: 'off' }),
      enroll: async () => {},
      deriveSecret: async () => new Uint8Array(),
      remove: async () => {},
    },
    clipboard: { writeText() {}, readText: () => '' },
    kdfN: 2 ** 15,
    now: () => (t += 10),
  });
  return { svc, snaps, raw: () => bytes };
}
async function ready() {
  const c = make();
  await c.svc.beginSetup(PW);
  await c.svc.confirmSetup();
  return c;
}
const login = (name: string, pw = 'pw') => ({
  type: 'login' as const,
  name,
  fields: { password: pw, username: 'u' },
});

describe('backup e ripristino nel servizio', () => {
  it('esporta solo con la master password giusta, anche a vault sbloccato', async () => {
    const { svc } = await ready();
    await svc.addEntry(login('Gmail'));
    await expect(svc.createBackup('sbagliata')).rejects.toMatchObject({ code: 'BAD_PASSWORD' });
    const { bytes, entries } = await svc.createBackup(PW);
    expect(entries).toBe(1);
    expect(dec(bytes)).not.toContain('Gmail');
    expect(svc.backupFileName()).toMatch(/^ApexCore-Backup-2026-12-\d\d-\d{4}\.vpbackup$/);
  });
  it('password del master sbagliata ripetutamente: blocco temporaneo come allo sblocco', async () => {
    const { svc } = await ready();
    for (let i = 0; i < 6; i++) await svc.createBackup('no').catch(() => {});
    await expect(svc.createBackup(PW)).rejects.toMatchObject({ code: 'RATE_LIMITED' });
  });
  it('password del backup errata: messaggio chiaro e vault attuale intatto', async () => {
    const a = await ready();
    await a.svc.addEntry(login('Originale'));
    const { bytes } = await a.svc.createBackup(PW);
    const b = await ready();
    await b.svc.addEntry(login('Altro'));
    const before = b.raw();
    b.svc.stageBackup('x.vpbackup', bytes);
    await expect(b.svc.previewBackup('password-sbagliata')).rejects.toMatchObject({
      code: 'BACKUP_BAD_PASSWORD',
    });
    await expect(b.svc.previewBackup('password-sbagliata')).rejects.toThrow(/non è stato toccato/);
    expect(b.raw()).toEqual(before);
    expect(b.svc.listEntries().map((e) => e.name)).toEqual(['Altro']);
    await expect(b.svc.confirmRestore('merge')).rejects.toThrow(/Nessun ripristino/); // nulla da applicare
    expect(b.svc.listEntries().map((e) => e.name)).toEqual(['Altro']);
  });
  it('un backup con il vecchio nome ApexVault-Backup-* si ripristina ancora', async () => {
    const a = await ready();
    await a.svc.addEntry(login('Vecchio'));
    const { bytes } = await a.svc.createBackup(PW);
    const b = await ready();
    b.svc.stageBackup('ApexVault-Backup-2026-01-01.vpbackup', bytes);
    const preview = await b.svc.previewBackup(PW);
    expect(preview.entries).toBe(1);
  });
  it('file non valido o senza averlo scelto: errori chiari', async () => {
    const { svc } = await ready();
    await expect(svc.previewBackup(PW)).rejects.toThrow(/Nessun backup/);
    svc.stageBackup('x.vpbackup', enc('non sono un backup'));
    await expect(svc.previewBackup(PW)).rejects.toMatchObject({ code: 'BACKUP_INVALID' });
  });
  it('ripristino "unisci" su un altro vault: aggiunge senza perdere nulla; anteprima senza segreti', async () => {
    const a = await ready();
    await a.svc.addEntry(login('Gmail', 'segreto-A'));
    await a.svc.addEntry({ type: 'pin', name: 'Bancomat', fields: { pin: '482913' } });
    const { bytes } = await a.svc.createBackup(PW);
    const b = await ready();
    await b.svc.addEntry(login('Locale'));
    b.svc.stageBackup('b.vpbackup', bytes);
    const p = await b.svc.previewBackup(PW);
    expect(p).toMatchObject({ entries: 2, trashed: 0, added: 2, updated: 0 });
    expect(JSON.stringify(p)).not.toMatch(/segreto-A|482913/);
    expect(b.svc.listEntries()).toHaveLength(1); // ancora nulla di cambiato
    const r = await b.svc.confirmRestore('merge');
    expect(r).toMatchObject({ added: 2, updated: 0, total: 3 });
    expect(b.svc.listEntries().map((e) => e.name)).toEqual(['Bancomat', 'Gmail', 'Locale']);
    expect(
      b.svc.revealField(b.svc.listEntries().find((e) => e.name === 'Gmail')!.id, 'password'),
    ).toBe('segreto-A');
    expect(b.snaps).toEqual([]); // "unisci" non sostituisce il file
  });
  it('ripristino "sostituisci": copia di sicurezza prima, poi il vault è identico al backup', async () => {
    const a = await ready();
    await a.svc.addEntry(login('DelBackup'));
    const { bytes } = await a.svc.createBackup(PW);
    const b = await ready();
    await b.svc.addEntry(login('DaPerdere'));
    b.svc.stageBackup('b.vpbackup', bytes);
    await b.svc.previewBackup(PW);
    await b.svc.confirmRestore('replace');
    expect(b.snaps).toHaveLength(1);
    expect(b.snaps[0]).toMatch(/^prima-ripristino-\d{10}$/);
    expect(b.svc.listEntries().map((e) => e.name)).toEqual(['DelBackup']);
    // il vault ripristinato si riapre con la master password attuale
    b.svc.lock();
    await b.svc.unlock(PW);
    expect(b.svc.listEntries().map((e) => e.name)).toEqual(['DelBackup']);
  });
  it('backup con una password diversa dalla master attuale (vecchia master)', async () => {
    const a = await ready();
    await a.svc.addEntry(login('Vecchio'));
    const { bytes } = await a.svc.createBackup(PW);
    const other = make();
    await other.svc.beginSetup('Altra-Master-Password-77!');
    await other.svc.confirmSetup();
    other.svc.stageBackup('v.vpbackup', bytes);
    await expect(other.svc.previewBackup('Altra-Master-Password-77!')).rejects.toMatchObject({
      code: 'BACKUP_BAD_PASSWORD',
    });
    expect((await other.svc.previewBackup(PW)).entries).toBe(1);
  });
  it('il blocco azzera backup e ripristino in sospeso', async () => {
    const a = await ready();
    await a.svc.addEntry(login('X'));
    const { bytes } = await a.svc.createBackup(PW);
    const b = await ready();
    b.svc.stageBackup('x.vpbackup', bytes);
    await b.svc.previewBackup(PW);
    b.svc.lock();
    await b.svc.unlock(PW);
    await expect(b.svc.confirmRestore('merge')).rejects.toThrow(/Nessun ripristino/);
    await expect(b.svc.previewBackup(PW)).rejects.toThrow(/Nessun backup/);
  });
  it('modalità non valida rifiutata', async () => {
    const a = await ready();
    await a.svc.addEntry(login('X'));
    const { bytes } = await a.svc.createBackup(PW);
    a.svc.stageBackup('x', bytes);
    await a.svc.previewBackup(PW);
    await expect(a.svc.confirmRestore('boh' as never)).rejects.toThrow(/Modalità/);
  });
});
