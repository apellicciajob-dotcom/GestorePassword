import { describe, expect, it } from 'vitest';
import {
  CSV_TEMPLATE_HEADERS,
  csvTemplate,
  expiryState,
  guessUrl,
  localIsoDate,
  looksLikeUrl,
  mergeSettings,
  DEFAULT_SETTINGS,
  normalizeInput,
  parseCsv,
  purgeExpiredTrash,
  readPasswordCsv,
  suggestSites,
  SITES,
  TRASH_MS,
  type VaultEntry,
  type VaultStorage,
} from '../core';
import { VaultService } from '../electron/vault-service';

describe('suggerimenti di siti (elenco locale)', () => {
  it('"telecom" suggerisce TIM con URL ufficiale', () => {
    const s = suggestSites('telecom');
    expect(s[0]).toMatchObject({ name: 'TIM (Telecom Italia)', url: 'https://www.tim.it' });
  });
  it('ignora maiuscole e accenti; troppo corto = nessun suggerimento', () => {
    expect(suggestSites('POSTE').some((x) => x.name.includes('Poste'))).toBe(true);
    expect(suggestSites('a')).toEqual([]);
    expect(suggestSites('zzzzqqq')).toEqual([]);
  });
  it("tutti gli URL dell'elenco sono https validi e senza duplicati di nome", () => {
    for (const s of SITES) expect(() => new URL(s.url)).not.toThrow();
    expect(SITES.every((s) => s.url.startsWith('https://'))).toBe(true);
    expect(new Set(SITES.map((s) => s.name)).size).toBe(SITES.length);
  });
  it('ipotesi di URL e riconoscimento dei domini', () => {
    expect(guessUrl('Mia Banca')).toBe('https://www.miabanca.com');
    expect(guessUrl('Società Più')).toBe('https://www.societapiu.com');
    expect(guessUrl('!')).toBe('');
    expect(guessUrl('12345')).toBe('');
    expect(looksLikeUrl('esempio.it')).toBe(true);
    expect(looksLikeUrl('https://a.b/c')).toBe(true);
    expect(looksLikeUrl('Mia Banca')).toBe(false);
  });
});

describe('lettura CSV', () => {
  it('virgolette, a capo nei campi, BOM e righe vuote', () => {
    const rows = parseCsv('﻿a,b,c\r\n"x, y","a ""q""\nriga2",z\r\n\r\n');
    expect(rows.map((r) => r.cells)).toEqual([
      ['a', 'b', 'c'],
      ['x, y', 'a "q"\nriga2', 'z'],
    ]);
    expect(rows[1]!.line).toBe(2);
  });
  it('separatore punto e virgola e tabulazione', () => {
    expect(parseCsv('a;b\n1;2')[1]!.cells).toEqual(['1', '2']);
    expect(parseCsv('a\tb\n1\t2')[1]!.cells).toEqual(['1', '2']);
  });
  it('formato Chrome/Edge', () => {
    const r = readPasswordCsv(
      'name,url,username,password,note\nGmail,https://mail.google.com,io@x.it,pw1,nota\n',
    );
    expect(r.records).toEqual([
      {
        line: 2,
        name: 'Gmail',
        url: 'https://mail.google.com',
        username: 'io@x.it',
        password: 'pw1',
        note: 'nota',
        passwordChangedAt: undefined,
      },
    ]);
  });
  it('formato Firefox: nome dal dominio e data cambio password', () => {
    const r = readPasswordCsv(
      '"url","username","password","httpRealm","formActionOrigin","guid","timeCreated","timeLastUsed","timePasswordChanged"\n' +
        '"https://www.amazon.it","mario","pw","","https://www.amazon.it","{x}","1","2","1700000000000"\n',
    );
    expect(r.records[0]).toMatchObject({
      name: 'amazon.it',
      username: 'mario',
      passwordChangedAt: 1_700_000_000_000,
    });
  });
  it('righe non importabili segnalate con il numero di riga', () => {
    const r = readPasswordCsv('Nome,URL,Username,Password,Note\nA,,u,,\n,,u,pw,\nOk,,u,pw,\n');
    expect(r.records.map((x) => x.name)).toEqual(['Ok']);
    expect(r.rejected).toEqual([
      { line: 2, reason: 'password mancante' },
      { line: 3, reason: 'né nome né URL' },
    ]);
  });
  it("un sito chiamato con # dopo l'intestazione non viene scartato come commento", () => {
    const r = readPasswordCsv('Nome,URL,Username,Password,Note\n#hash,,u,pw,');
    expect(r.records.map((x) => x.name)).toEqual(['#hash']);
  });
  it('senza colonna password: errore di formato', () => {
    expect(readPasswordCsv('a,b\n1,2').formatError).toMatch(/Password/);
    expect(readPasswordCsv('').formatError).toMatch(/vuoto/);
  });
  it('il modello ha le intestazioni giuste e la riga di esempio non si importa', () => {
    const t = csvTemplate();
    const lines = t.split('\r\n');
    expect(lines).toContain(CSV_TEMPLATE_HEADERS.join(';'));
    expect(lines.filter((l) => l.replace('﻿', '').startsWith('#')).length).toBeGreaterThan(3);
    const r = readPasswordCsv(t);
    expect(r.records).toEqual([]);
    expect(r.rejected[0]!.reason).toMatch(/esempio/);
  });
});

describe('scadenze', () => {
  const t = '2026-12-09';
  it('stati: scaduta, in scadenza, lontana', () => {
    expect(expiryState('2026-12-01', t, 30)).toEqual({ state: 'expired', daysLeft: -8 });
    expect(expiryState('2026-12-09', t, 30)).toEqual({ state: 'soon', daysLeft: 0 });
    expect(expiryState('2027-01-08', t, 30)).toEqual({ state: 'soon', daysLeft: 30 });
    expect(expiryState('2027-01-09', t, 30)).toBeNull();
    expect(expiryState(undefined, t, 30)).toBeNull();
    expect(expiryState('boh', t, 30)).toBeNull();
  });
  it("attraversa il cambio d'anno e gli anni bisestili", () => {
    expect(expiryState('2028-03-01', '2028-02-28', 5)).toEqual({ state: 'soon', daysLeft: 2 });
    expect(localIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
  it('impostazione: giorni 1-365', () => {
    expect(DEFAULT_SETTINGS.expiryWarningDays).toBe(30);
    expect(() => mergeSettings(DEFAULT_SETTINGS, { expiryWarningDays: 0 })).toThrow();
    expect(() => mergeSettings(DEFAULT_SETTINGS, { expiryWarningDays: 366 })).toThrow();
    expect(mergeSettings(DEFAULT_SETTINGS, { expiryWarningDays: 60 }).expiryWarningDays).toBe(60);
  });
});

describe('icone', () => {
  it('solo chiavi del catalogo', () => {
    expect(
      normalizeInput({ type: 'login', name: 'a', icon: 'banca', fields: { password: 'p' } }).icon,
    ).toBe('banca');
    expect(() =>
      normalizeInput({ type: 'login', name: 'a', icon: 'x<script>', fields: { password: 'p' } }),
    ).toThrow(/Icona/);
  });
});

function setup(now = () => 1_000_000) {
  let bytes: Uint8Array | null = null;
  const storage: VaultStorage = {
    read: async () => (bytes ? new Uint8Array(bytes) : null),
    write: async (d) => {
      bytes = new Uint8Array(d);
    },
  };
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
    now,
  });
  return { svc, storage };
}
const PW = 'Correct-Horse-Battery-2026!';
const login = (name: string, password = 'pw', extra: Record<string, string> = {}) => ({
  type: 'login' as const,
  name,
  fields: { password, ...extra },
});

describe('cestino', () => {
  it('elimina -> cestino -> ripristina; poi elimina definitivamente', async () => {
    const { svc } = setup();
    await svc.beginSetup(PW);
    await svc.confirmSetup();
    const a = await svc.addEntry(login('Alfa'));
    await svc.addEntry(login('Beta'));
    await svc.deleteEntry(a.id);
    expect(svc.listEntries().map((e) => e.name)).toEqual(['Beta']);
    expect(svc.listTrash().map((e) => e.name)).toEqual(['Alfa']);
    expect(() => svc.getEntry(a.id)).toThrow(/non trovata/);
    expect(() => svc.revealField(a.id, 'password')).toThrow();
    expect(JSON.stringify(svc.listTrash())).not.toContain('pw');
    await svc.restoreEntry(a.id);
    expect(svc.listEntries().map((e) => e.name)).toEqual(['Alfa', 'Beta']);
    expect(svc.listTrash()).toEqual([]);
    await svc.deleteEntry(a.id);
    await svc.purgeEntry(a.id);
    expect(svc.listTrash()).toEqual([]);
    await expect(svc.restoreEntry(a.id)).rejects.toThrow(/cestino/);
  });
  it('svuota il cestino senza toccare le voci attive', async () => {
    const { svc } = setup();
    await svc.beginSetup(PW);
    await svc.confirmSetup();
    const a = await svc.addEntry(login('A'));
    const b = await svc.addEntry(login('B'));
    await svc.addEntry(login('C'));
    await svc.deleteEntry(a.id);
    await svc.deleteEntry(b.id);
    expect(await svc.emptyTrash()).toBe(2);
    expect(svc.listEntries().map((e) => e.name)).toEqual(['C']);
  });
  it('dopo 30 giorni le voci del cestino spariscono allo sblocco; prima no', async () => {
    let t = 1_000_000;
    const { svc } = setup(() => t);
    await svc.beginSetup(PW);
    await svc.confirmSetup();
    const a = await svc.addEntry(login('Vecchia'));
    await svc.deleteEntry(a.id);
    svc.lock();
    t += TRASH_MS - 1000;
    await svc.unlock(PW);
    expect(svc.listTrash()).toHaveLength(1);
    svc.lock();
    t += 2000;
    await svc.unlock(PW);
    expect(svc.listTrash()).toHaveLength(0);
  });
  it('purgeExpiredTrash è puro e conserva le voci attive', () => {
    const mk = (id: string, deletedAt?: number): VaultEntry => ({
      id,
      type: 'login',
      name: id,
      fields: {},
      createdAt: 0,
      updatedAt: 0,
      deletedAt,
    });
    const out = purgeExpiredTrash([mk('a'), mk('b', 0), mk('c', TRASH_MS)], TRASH_MS + 1);
    expect(out.map((e) => e.id)).toEqual(['a', 'c']);
  });
});

describe('importazione CSV nel servizio', () => {
  const CSV =
    'name,url,username,password,note\nGmail,https://mail.google.com,io@x.it,pw1,\nAmazon,https://www.amazon.it,mario,pw2,nota\nGmail,https://mail.google.com,io@x.it,pw1,\n,,u,pw,\nSenza,,u,,\n';
  it('anteprima senza scrivere; conferma crea login; duplicati e scarti contati', async () => {
    const { svc } = setup();
    await svc.beginSetup(PW);
    await svc.confirmSetup();
    await svc.addEntry(login('Amazon', 'pw2', { url: 'https://www.amazon.it', username: 'mario' }));
    const p = svc.previewCsv('x.csv', CSV);
    expect(p).toMatchObject({ total: 5, toImport: 1, duplicates: 2 });
    expect(p.rejected.map((r) => r.line)).toEqual([5, 6]);
    expect(JSON.stringify(p)).not.toMatch(/pw1|pw2/); // nessun valore sensibile nell'anteprima
    expect(svc.listEntries()).toHaveLength(1); // ancora niente di scritto
    expect(await svc.confirmImport()).toBe(1);
    expect(svc.listEntries().map((e) => e.name)).toEqual(['Amazon', 'Gmail']);
    await expect(svc.confirmImport()).rejects.toThrow(/Nessuna importazione/);
  });
  it("annullare o bloccare azzera l'importazione in sospeso", async () => {
    const { svc } = setup();
    await svc.beginSetup(PW);
    await svc.confirmSetup();
    svc.previewCsv('x.csv', CSV);
    svc.lock();
    await svc.unlock(PW);
    await expect(svc.confirmImport()).rejects.toThrow(/Nessuna importazione/);
  });
  it('file senza colonna password o troppo grande: rifiutato', async () => {
    const { svc } = setup();
    await svc.beginSetup(PW);
    await svc.confirmSetup();
    expect(() => svc.previewCsv('x.csv', 'a,b\n1,2')).toThrow(/Password/);
    expect(() => svc.previewCsv('x.csv', 'x'.repeat(10_000_001))).toThrow(/grande/);
  });
});

describe('report delle righe scartate', () => {
  const CSV =
    'name,url,username,password,note\nGmail,https://mail.google.com,io@x.it,pw1,\nAmazon,https://www.amazon.it,mario,SEGRETA,nota riservata\nGmail,https://mail.google.com,io@x.it,pw1,\n,,u,pw,\nSenza,,utente,,\n';
  it('elenca scartate e duplicati con riga, motivo e dati non sensibili: mai password né note', async () => {
    const { svc } = setup();
    await svc.beginSetup(PW);
    await svc.confirmSetup();
    await svc.addEntry(
      login('Amazon', 'SEGRETA', { url: 'https://www.amazon.it', username: 'mario' }),
    );
    const p = svc.previewCsv('x.csv', CSV);
    expect(p.reportRows).toBe(4); // 2 duplicati + 2 scartate
    const report = svc.importReport();
    const lines = report.split('\r\n');
    expect(lines.some((l) => l.startsWith('Riga;Motivo;Cosa fare;Nome;URL;Username'))).toBe(true);
    expect(
      lines.some((l) => l.startsWith('6;password mancante;') && l.endsWith(';Senza;;utente')),
    ).toBe(true);
    expect(lines.some((l) => l.startsWith('5;né nome né URL;'))).toBe(true);
    expect(lines.filter((l) => /^[34];"già presente/.test(l))).toHaveLength(2);
    expect(report).not.toMatch(/pw1|SEGRETA|nota riservata/);
  });
  it('il report resta disponibile dopo la conferma e sparisce alla chiusura o al blocco', async () => {
    const { svc } = setup();
    await svc.beginSetup(PW);
    await svc.confirmSetup();
    svc.previewCsv('x.csv', CSV);
    await svc.confirmImport();
    expect(svc.importReport()).toContain('password mancante');
    svc.cancelImport();
    expect(() => svc.importReport()).toThrow(/Non ci sono righe/);
    svc.previewCsv('x.csv', CSV);
    svc.lock();
    await svc.unlock(PW);
    expect(() => svc.importReport()).toThrow(/Non ci sono righe/);
  });
  it("senza righe scartate non c'è nessun report", async () => {
    const { svc } = setup();
    await svc.beginSetup(PW);
    await svc.confirmSetup();
    const p = svc.previewCsv('ok.csv', 'name,url,username,password,note\nA,,u,pw,\n');
    expect(p.reportRows).toBe(0);
    expect(() => svc.importReport()).toThrow(/Non ci sono righe/);
  });
});

describe('esportazione CSV in chiaro', () => {
  it('colonne standard con ";", solo voci attive; password sbagliata rifiutata', async () => {
    const { svc } = setup();
    await svc.beginSetup(PW);
    await svc.confirmSetup();
    await svc.addEntry(login('Amazon', 'pw;uno', { url: 'https://amazon.it', username: 'mario' }));
    const gone = await svc.addEntry(login('Vecchio', 'pwvecchia'));
    await svc.deleteEntry(gone.id);
    await expect(svc.exportPlainCsv('sbagliata-sbagliata')).rejects.toThrow();
    const { text, count } = await svc.exportPlainCsv(PW);
    expect(count).toBe(1);
    const lines = text.split('\r\n');
    expect(lines[0]!.replace(String.fromCharCode(0xfeff), '')).toBe(
      'Nome;URL;Username;Password;Note',
    );
    expect(lines[1]).toBe('Amazon;https://amazon.it;mario;"pw;uno";');
    expect(text).not.toContain('pwvecchia');
  });
});
