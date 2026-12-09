import { describe, expect, it } from 'vitest';
import { matchSite, type VaultStorage } from '../core';
import { VaultService } from '../electron/vault-service';

const PW = 'Correct-Horse-Battery-2026!';
function setup() {
  let bytes: Uint8Array | null = null;
  const storage: VaultStorage = {
    read: async () => (bytes ? new Uint8Array(bytes) : null),
    write: async (d) => {
      bytes = new Uint8Array(d);
    },
  };
  let t = 1000;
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
  return svc;
}
async function ready() {
  const svc = setup();
  await svc.beginSetup(PW);
  await svc.confirmSetup();
  return svc;
}
const login = (name: string, fields: Record<string, string> = {}) => ({
  type: 'login' as const,
  name,
  fields: { password: 'pw', ...fields },
});

describe('corrispondenza prudente dei siti', () => {
  it('esatta, per alias o con parola iniziale; mai "contiene"', () => {
    expect(matchSite('Gmail')?.url).toBe('https://mail.google.com');
    expect(matchSite('  netflix ')?.url).toBe('https://www.netflix.com');
    expect(matchSite('Telecom Italia')?.name).toContain('TIM');
    expect(matchSite('Gmail personale')?.name).toBe('Gmail');
    expect(matchSite('Il mio Gmail')).toBeNull();
    expect(matchSite('ZZ')).toBeNull();
    expect(matchSite('Società Sconosciuta')).toBeNull();
  });
});

describe('voci senza URL', () => {
  it('la lista segnala missingUrl e applyUrls compila solo quelle senza URL', async () => {
    const svc = await ready();
    const a = await svc.addEntry(login('Netflix'));
    const b = await svc.addEntry(login('Amazon', { url: 'https://www.amazon.it' }));
    const pin = await svc.addEntry({ type: 'pin', name: 'Bancomat', fields: { pin: '1' } });
    const flags = Object.fromEntries(svc.listEntries().map((e) => [e.name, e.missingUrl]));
    expect(flags).toEqual({ Netflix: true, Amazon: false, Bancomat: false });
    const before = svc.getEntryForEdit(a.id).updatedAt;
    const n = await svc.applyUrls([
      { id: a.id, url: 'https://www.netflix.com' },
      { id: b.id, url: 'https://sito-sbagliato.example' }, // ha già un URL: non si tocca
      { id: pin.id, url: 'https://x.example' }, // il tipo non ha URL
    ]);
    expect(n).toBe(1);
    expect(svc.getEntryForEdit(a.id).fields.url).toBe('https://www.netflix.com');
    expect(svc.getEntryForEdit(a.id).fields.password).toBe('pw');
    expect(svc.getEntryForEdit(a.id).updatedAt).toBe(before);
    expect(svc.getEntryForEdit(b.id).fields.url).toBe('https://www.amazon.it');
    expect(svc.listEntries().some((e) => e.missingUrl)).toBe(false);
  });
  it('rifiuta URL non http(s) e liste non valide', async () => {
    const svc = await ready();
    const a = await svc.addEntry(login('Netflix'));
    await expect(svc.applyUrls([{ id: a.id, url: 'javascript:alert(1)' }])).rejects.toThrow(/URL/);
    await expect(svc.applyUrls([{ id: a.id, url: 'file:///c:/x' }])).rejects.toThrow(/URL/);
    await expect(svc.applyUrls('x' as never)).rejects.toThrow();
    expect(svc.getEntryForEdit(a.id).fields.url).toBeUndefined();
  });
  it('le voci nel cestino non vengono toccate', async () => {
    const svc = await ready();
    const a = await svc.addEntry(login('Netflix'));
    await svc.deleteEntry(a.id);
    expect(await svc.applyUrls([{ id: a.id, url: 'https://www.netflix.com' }])).toBe(0);
  });
});

describe('conversione e tipo di importazione', () => {
  it('login -> credenziali multiple conserva tutti i dati, poi si aggiungono i codici', async () => {
    const svc = await ready();
    const a = await svc.addEntry({
      ...login('Banca', { url: 'https://b.it', username: 'mrossi', note: 'n' }),
      icon: 'banca',
    });
    const v = await svc.convertToMultiple(a.id);
    expect(v.type).toBe('credenziali_multiple');
    expect(v.icon).toBe('banca');
    const full = svc.getEntryForEdit(a.id);
    expect(full.fields).toEqual({
      url: 'https://b.it',
      username: 'mrossi',
      password: 'pw',
      note: 'n',
    });
    expect(full.createdAt).toBe(a.createdAt);
    await svc.updateEntry(a.id, {
      type: 'credenziali_multiple',
      name: 'Banca',
      fields: { ...full.fields, pin: '4321', codice_seriale: 'ABCD-1234-EFGH-5678' },
    });
    expect(svc.revealField(a.id, 'pin')).toBe('4321');
    await expect(svc.convertToMultiple(a.id)).rejects.toThrow(/solo gli accessi/);
  });
  it('importazione come credenziali multiple', async () => {
    const svc = await ready();
    svc.previewCsv('x.csv', 'Nome,URL,Username,Password,Note\nFirma,https://f.it,mrossi,pw,n\n');
    expect(await svc.confirmImport('credenziali_multiple')).toBe(1);
    const e = svc.listEntries()[0]!;
    expect(e.type).toBe('credenziali_multiple');
    expect(svc.getEntryForEdit(e.id).fields).toMatchObject({ url: 'https://f.it', password: 'pw' });
  });
  it('tipo di importazione non valido: rifiutato', async () => {
    const svc = await ready();
    svc.previewCsv('x.csv', 'Nome,URL,Username,Password,Note\nA,,u,pw,\n');
    await expect(svc.confirmImport('pin' as never)).rejects.toThrow(/non valido/);
  });
});
