import { describe, expect, it } from 'vitest';
import {
  compareEntries,
  createEntry,
  decodeVaultData,
  emptyVaultData,
  encodeVaultData,
  estimateStrength,
  normalizeInput,
  searchEntries,
  updatedEntry,
} from '../core';

const mk = (name: string, username = 'u') => createEntry({ name, username, password: 'p' }, 1);

describe('modello vault', () => {
  it('round-trip di codifica', () => {
    const d = emptyVaultData();
    d.entries.push(
      createEntry(
        {
          name: 'Gmail',
          url: 'https://mail.google.com',
          username: 'io@x.it',
          password: 'pw',
          notes: 'n',
        },
        5,
      ),
    );
    expect(decodeVaultData(encodeVaultData(d))).toEqual(d);
  });

  it('contenuto malformato -> CORRUPT', () => {
    const enc = (o: unknown) => new TextEncoder().encode(JSON.stringify(o));
    expect(() => decodeVaultData(new TextEncoder().encode('xx'))).toThrow();
    expect(() => decodeVaultData(enc({ version: 2, entries: [] }))).toThrow();
    expect(() => decodeVaultData(enc({ version: 1, entries: [{ id: 1 }] }))).toThrow();
  });

  it('validazione input: nome e password obbligatori, limiti di lunghezza', () => {
    expect(() => normalizeInput({ name: '  ', username: 'u', password: 'p' })).toThrow(
      /obbligatorio/,
    );
    expect(() => normalizeInput({ name: 'a', username: 'u', password: '' })).toThrow(
      /obbligatorio/,
    );
    expect(() => normalizeInput({ name: 'a'.repeat(201), username: 'u', password: 'p' })).toThrow(
      /lungo/,
    );
    expect(() =>
      normalizeInput({ name: 'a', username: 5 as unknown as string, password: 'p' }),
    ).toThrow();
    expect(normalizeInput({ name: ' Gmail ', username: 'u', password: 'p' })).toMatchObject({
      name: 'Gmail',
      url: '',
      notes: '',
    });
  });

  it('modifica aggiorna updatedAt e mantiene id e createdAt', () => {
    const e = mk('A');
    const u = updatedEntry(e, { name: 'B', username: 'x', password: 'y' }, 99);
    expect(u).toMatchObject({ id: e.id, createdAt: 1, updatedAt: 99, name: 'B' });
  });

  it('ordinamento alfabetico per sito, senza distinguere maiuscole né accenti', () => {
    const list = [mk('zeta'), mk('Àlfa'), mk('beta'), mk('Alfa', 'z')]
      .sort(compareEntries)
      .map((e) => e.name);
    expect(list).toEqual(['Àlfa', 'Alfa', 'beta', 'zeta']); // pari merito -> per username
  });

  it('ricerca live per nome sito o username, senza accenti e con più parole', () => {
    const entries = [
      mk('Gmail', 'mario.rossi'),
      mk('GitHub', 'mrossi'),
      mk('Società Acqua', 'info'),
    ];
    expect(searchEntries(entries, '').map((e) => e.name)).toEqual(
      ['Gmail', 'GitHub', 'Società Acqua'].sort((a, b) =>
        a.localeCompare(b, 'it', { sensitivity: 'base' }),
      ),
    );
    expect(searchEntries(entries, 'gma').map((e) => e.name)).toEqual(['Gmail']);
    expect(searchEntries(entries, 'ROSSI').map((e) => e.name)).toEqual(['GitHub', 'Gmail']);
    expect(searchEntries(entries, 'societa').map((e) => e.name)).toEqual(['Società Acqua']);
    expect(searchEntries(entries, 'gm rossi')).toHaveLength(1);
    expect(searchEntries(entries, 'nonesiste')).toEqual([]);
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
