import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { csvTemplate, readPasswordCsv } from '../core';
import { LEGACY_DATA_DIR_NAME, legacyUserDataDir } from '../electron/config';

describe('separatore del CSV', () => {
  it('il modello usa il punto e virgola e lo dichiara nelle istruzioni', () => {
    const lines = csvTemplate().split('\r\n');
    expect(lines).toContain('Nome;URL;Username;Password;Note');
    expect(lines.some((l) => l.includes('punto e virgola (;) per separare le colonne'))).toBe(true);
    expect(lines.filter((l) => l.includes('Nome;URL')).length).toBe(1);
  });
  it('il modello ha una riga di commento in una sola cella (tra virgolette)', () => {
    const l = csvTemplate()
      .split('\r\n')
      .find((x) => x.includes('punto e virgola'))!;
    expect(l.replace(/^\uFEFF/, '')).toMatch(/^"#.*"$/);
  });
  const rows = (d: string) =>
    ['Nome', 'URL', 'Username', 'Password', 'Note']
      .join(d)
      .concat('\n', ['Sito', 'https://a.it', 'mario', 'pw1', 'ciao'].join(d), '\n');
  it('legge il punto e virgola', () => {
    const r = readPasswordCsv(rows(';'));
    expect(r.formatError).toBeUndefined();
    expect(r.records.map((x) => [x.name, x.username, x.password, x.note])).toEqual([
      ['Sito', 'mario', 'pw1', 'ciao'],
    ]);
  });
  it('legge la virgola', () => {
    const r = readPasswordCsv(rows(','));
    expect(r.records.map((x) => [x.name, x.password])).toEqual([['Sito', 'pw1']]);
  });
  it('legge la tabulazione', () => {
    expect(readPasswordCsv(rows('\t')).records).toHaveLength(1);
  });
  it('il separatore si riconosce anche con le istruzioni in testa (modello con ; o ,)', () => {
    const semi = readPasswordCsv(csvTemplate());
    expect(semi.formatError).toBeUndefined();
    expect(semi.rejected[0]!.reason).toMatch(/esempio/);
    const comma = csvTemplate().replace(/;/g, ','); // anche se un programma lo risalva con la virgola
    const r = readPasswordCsv(comma);
    expect(r.formatError).toBeUndefined();
  });
  it('una password con virgola dentro un file con punto e virgola resta intera', () => {
    const r = readPasswordCsv('Nome;URL;Username;Password;Note\nS;;u;a,b,c;\n');
    expect(r.records[0]!.password).toBe('a,b,c');
  });
  it('una password con punto e virgola, tra virgolette, resta intera', () => {
    const r = readPasswordCsv('Nome;URL;Username;Password;Note\nS;;u;"a;b";\n');
    expect(r.records[0]!.password).toBe('a;b');
  });
});

describe('cartella dati', () => {
  it('resta la cartella VaultPersonale anche con il nuovo nome del prodotto', () => {
    expect(LEGACY_DATA_DIR_NAME).toBe('VaultPersonale');
    expect(legacyUserDataDir(path.join('AppData', 'Roaming'))).toBe(
      path.join('AppData', 'Roaming', 'VaultPersonale'),
    );
  });
});
