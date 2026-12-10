import { describe, expect, it } from 'vitest';
import {
  compareEntries,
  createEntry,
  decodeVaultData,
  emptyVaultData,
  encodeVaultData,
  entryExpiry,
  entrySearchText,
  entrySearchParts,
  entrySubtitle,
  fieldDef,
  maskValue,
  TYPES,
  estimateStrength,
  normalizeInput,
  searchEntries,
  updatedEntry,
} from '../core';

const login = (name: string, username = 'u', password = 'p') => ({
  type: 'login' as const,
  name,
  fields: { username, password },
});
const mk = (name: string, username = 'u') => createEntry(login(name, username), 1);
const sum = (e: ReturnType<typeof mk>) => ({
  name: e.name,
  subtitle: entrySubtitle(e),
  searchText: entrySearchText(e),
  ...entrySearchParts(e),
});

describe('modello vault v2', () => {
  it('round-trip di codifica', () => {
    const d = emptyVaultData();
    d.entries.push(
      createEntry(
        {
          type: 'login',
          name: 'Gmail',
          fields: {
            url: 'https://mail.google.com',
            username: 'io@x.it',
            password: 'pw',
            note: 'n',
          },
        },
        5,
      ),
    );
    expect(decodeVaultData(encodeVaultData(d))).toEqual({ data: d, migrated: false });
  });

  it('contenuto malformato -> errore; versione futura -> UNSUPPORTED', () => {
    const enc = (o: unknown) => new TextEncoder().encode(JSON.stringify(o));
    expect(() => decodeVaultData(new TextEncoder().encode('xx'))).toThrow();
    expect(() => decodeVaultData(enc({ version: 2, entries: [{ id: 1 }] }))).toThrow();
    expect(() => decodeVaultData(enc({ version: 1, entries: [{ id: 1 }] }))).toThrow();
    expect(() => decodeVaultData(enc({ version: 3, entries: [] }))).toThrow(/più recente/);
    expect(() =>
      decodeVaultData(
        enc({
          version: 2,
          entries: [{ id: 'a', type: 'boh', name: 'x', fields: {}, createdAt: 1, updatedAt: 1 }],
        }),
      ),
    ).toThrow();
  });

  it('migrazione v1 -> v2: ogni voce diventa login con gli stessi dati', () => {
    const v1 = {
      version: 1,
      entries: [
        {
          id: 'a',
          name: 'Gmail',
          url: 'https://g.it',
          username: 'u',
          password: 'pw',
          notes: 'n\nm',
          createdAt: 10,
          updatedAt: 20,
        },
        {
          id: 'b',
          name: 'Vuoto',
          url: '',
          username: '',
          password: 'x',
          notes: '',
          createdAt: 1,
          updatedAt: 2,
        },
      ],
    };
    const { data, migrated } = decodeVaultData(new TextEncoder().encode(JSON.stringify(v1)));
    expect(migrated).toBe(true);
    expect(data.version).toBe(2);
    expect(data.entries[0]).toEqual({
      id: 'a',
      type: 'login',
      name: 'Gmail',
      fields: { url: 'https://g.it', username: 'u', password: 'pw', note: 'n\nm' },
      createdAt: 10,
      updatedAt: 20,
      passwordChangedAt: 10,
    });
    expect(data.entries[1]!.fields).toEqual({ password: 'x' });
  });

  it('validazione: obbligatori, limiti, tipo e campi sconosciuti', () => {
    expect(() => normalizeInput(login('  '))).toThrow(/obbligatorio/);
    expect(() => normalizeInput(login('a', 'u', ''))).toThrow(/Password/);
    expect(() => normalizeInput(login('a'.repeat(201)))).toThrow(/massimo/);
    expect(() => normalizeInput({ type: 'boh' as never, name: 'a', fields: {} })).toThrow(/Tipo/);
    expect(() =>
      normalizeInput({ type: 'login', name: 'a', fields: { password: 'p', pin: '1' } }),
    ).toThrow(/non previsto/);
    expect(() =>
      normalizeInput({ type: 'login', name: 'a', fields: { password: 5 as never } }),
    ).toThrow();
    expect(() =>
      normalizeInput({ type: 'login', name: 'a', fields: { password: 'p', username: 'a\nb' } }),
    ).toThrow(/a capo/);
    expect(
      normalizeInput({
        type: 'login',
        name: ' Gmail ',
        fields: { password: 'p', username: ' u ' },
      }),
    ).toEqual({
      type: 'login',
      name: 'Gmail',
      fields: { password: 'p', username: 'u' },
    });
  });

  it('i campi sensibili non vengono modificati (spazi iniziali inclusi)', () => {
    expect(normalizeInput(login('a', 'u', ' pw ')).fields.password).toBe(' pw ');
  });

  it('tipi: pin, nota sicura, api key, credenziali multiple', () => {
    expect(() => normalizeInput({ type: 'pin', name: 'Bancomat', fields: {} })).toThrow(/PIN/);
    expect(
      normalizeInput({
        type: 'pin',
        name: 'Bancomat',
        fields: { pin: '1234', scadenza: '2027-05-31' },
      }).fields.pin,
    ).toBe('1234');
    expect(() =>
      normalizeInput({ type: 'pin', name: 'B', fields: { pin: '1', scadenza: '31/05/2027' } }),
    ).toThrow(/data/);
    expect(() =>
      normalizeInput({ type: 'pin', name: 'B', fields: { pin: '1', scadenza: '2027-02-30' } }),
    ).toThrow(/data/);
    expect(() => normalizeInput({ type: 'nota_sicura', name: 'Codici', fields: {} })).toThrow(
      /Contenuto/,
    );
    expect(
      normalizeInput({ type: 'nota_sicura', name: 'Codici', fields: { contenuto: 'riga1\nriga2' } })
        .fields.contenuto,
    ).toBe('riga1\nriga2');
    expect(
      normalizeInput({ type: 'api_key', name: 'AWS', fields: { chiave_api: 'AKIA123' } }).type,
    ).toBe('api_key');
    expect(() =>
      normalizeInput({ type: 'credenziali_multiple', name: 'Firma', fields: { username: 'solo' } }),
    ).toThrow(/almeno uno/);
    const multi = normalizeInput({
      type: 'credenziali_multiple',
      name: 'Firma Digitale Aruba',
      fields: { codice_seriale: 'ABCD-1234-EFGH-5678', pin: '4321', data_scadenza: '2027-01-01' },
    });
    expect(Object.keys(multi.fields)).toEqual(['codice_seriale', 'pin', 'data_scadenza']);
  });

  it('modifica: aggiorna updatedAt, mantiene id/createdAt, il tipo non cambia', () => {
    const e = mk('A');
    const u = updatedEntry(e, login('B', 'x', 'y'), 99);
    expect(u).toMatchObject({
      id: e.id,
      createdAt: 1,
      updatedAt: 99,
      name: 'B',
      passwordChangedAt: 99,
    });
    expect(updatedEntry(e, login('B', 'x', 'p'), 99).passwordChangedAt).toBe(1); // password invariata
    expect(() => updatedEntry(e, { type: 'pin', name: 'A', fields: { pin: '1' } }, 2)).toThrow(
      /tipo/,
    );
  });

  it('mascheramento: mai parziale per password e PIN; ultimi 4 solo per seriali/chiavi lunghi', () => {
    const pw = fieldDef('login', 'password')!;
    const pin = fieldDef('pin', 'pin')!;
    const serial = fieldDef('credenziali_multiple', 'codice_seriale')!;
    const key = fieldDef('api_key', 'chiave_api')!;
    expect(maskValue(pw, 'SuperSegreta123')).not.toMatch(/123|Seg/);
    expect(maskValue(pin, '123456')).not.toMatch(/\d/);
    expect(maskValue(serial, 'ABCD-1234-EFGH-5678')).toBe('•••• 5678');
    expect(maskValue(key, 'sk_live_abcdefghij')).toBe('•••• ghij');
    expect(maskValue(key, 'corta123')).not.toMatch(/123/); // < 12 caratteri
    expect(maskValue(pw, '')).toBe('');
    expect(maskValue(pw, 'a')).toBe(maskValue(pw, 'a'.repeat(40))); // non rivela la lunghezza
  });

  it('il registro: i campi sensibili non sono mai ricercabili né nel sottotitolo', () => {
    for (const t of TYPES) {
      for (const f of t.fields) if (f.secret) expect(f.searchable).toBeFalsy();
      for (const k of t.subtitleFields) expect(fieldDef(t.type, k)?.secret).toBeFalsy();
      if (t.expiryField) expect(fieldDef(t.type, t.expiryField)?.kind).toBe('date');
    }
    const p = createEntry(
      { type: 'pin', name: 'Bancomat', fields: { descrizione: 'Intesa', pin: '9876' } },
      1,
    );
    expect(entrySearchText(p)).toBe('Intesa');
    expect(entrySubtitle(p)).toBe('Intesa');
    expect(
      entryExpiry(
        createEntry({ type: 'pin', name: 'B', fields: { pin: '1', scadenza: '2027-05-31' } }, 1),
      ),
    ).toBe('2027-05-31');
  });

  it('ordinamento alfabetico, senza distinguere maiuscole né accenti', () => {
    const list = [mk('zeta'), mk('Àlfa'), mk('beta'), mk('Alfa', 'z')]
      .map(sum)
      .sort(compareEntries)
      .map((e) => `${e.name}/${e.subtitle}`);
    expect(list).toEqual(['Àlfa/u', 'Alfa/z', 'beta/u', 'zeta/u']);
  });

  it('ricerca live per nome, username, senza accenti e con più parole; mai per segreti', () => {
    const entries = [
      mk('Gmail', 'mario.rossi'),
      mk('GitHub', 'mrossi'),
      mk('Società Acqua', 'info'),
    ].map(sum);
    expect(searchEntries(entries, '').map((e) => e.name)).toEqual([
      'GitHub',
      'Gmail',
      'Società Acqua',
    ]);
    expect(searchEntries(entries, 'gma').map((e) => e.name)).toEqual(['Gmail']);
    expect(searchEntries(entries, 'ROSSI').map((e) => e.name)).toEqual(['GitHub', 'Gmail']);
    expect(searchEntries(entries, 'societa').map((e) => e.name)).toEqual(['Società Acqua']);
    expect(searchEntries(entries, 'gm rossi')).toHaveLength(1);
    expect(searchEntries(entries, 'nonesiste')).toEqual([]);
    expect(searchEntries(entries, 'p')).toEqual([]); // la password 'p' non è ricercabile
  });

  it('ricerca limitata a un campo', () => {
    const entries = [
      mk('Gmail Lavoro', 'anna'),
      mk('Gmail Personale', 'bruno'),
      mk('Amazon', 'mario@gmail.com'),
      createEntry(
        {
          type: 'login',
          name: 'Sito',
          fields: { url: 'https://mail.google.com', username: 'x', password: 'p' },
        },
        1,
      ),
    ].map(sum);
    const names = (q: string, s: 'all' | 'name' | 'username' | 'url') =>
      searchEntries(entries, q, s).map((e) => e.name);
    expect(names('gmail', 'all')).toEqual(['Amazon', 'Gmail Lavoro', 'Gmail Personale']);
    expect(names('gmail', 'name')).toEqual(['Gmail Lavoro', 'Gmail Personale']);
    expect(names('gmail', 'username')).toEqual(['Amazon']);
    expect(names('anna', 'username')).toEqual(['Gmail Lavoro']);
    expect(names('anna', 'name')).toEqual([]);
    expect(names('google', 'url')).toEqual(['Sito']);
    expect(names('google', 'username')).toEqual([]);
    expect(names('', 'name')).toHaveLength(4);
  });
});

describe('robustezza', () => {
  it('stima crescente con lunghezza e varietà', () => {
    expect(estimateStrength('').bits).toBe(0);
    expect(estimateStrength('abc').level).toBe(0);
    expect(estimateStrength('abcdefghijkl').bits).toBeLessThan(60);
    expect(estimateStrength('Tr0ub4dor&3-cavallo-batteria').level).toBeGreaterThanOrEqual(3);
    expect(estimateStrength('aaaaaaaaaaaaaaaa').bits).toBeLessThan(
      estimateStrength('abcdefghijklmnop').bits,
    );
  });
});
