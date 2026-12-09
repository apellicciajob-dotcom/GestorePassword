import { describe, expect, it } from 'vitest';
import { buildPlainCsv, readPasswordCsv, toExportRow } from '../core';

const e = (
  type: Parameters<typeof toExportRow>[0]['type'],
  name: string,
  fields: Record<string, string>,
) => ({
  type,
  name,
  fields,
});

describe('esportazione in chiaro: ricondotta alle 5 colonne', () => {
  it('accesso a un sito', () => {
    expect(
      toExportRow(e('login', 'A', { url: 'u', username: 'n', password: 'p', note: 'x' })),
    ).toEqual({
      name: 'A',
      url: 'u',
      username: 'n',
      password: 'p',
      note: 'x',
    });
  });
  it('chiave API: servizio come URL, chiave come password, il resto in Note', () => {
    const r = toExportRow(
      e('api_key', 'K', {
        servizio: 'https://s',
        chiave_api: 'k1',
        token_secondario: 't2',
        scadenza: '2027-01-01',
        note: 'n',
      }),
    );
    expect(r).toMatchObject({ url: 'https://s', password: 'k1' });
    expect(r.note).toBe('n\nSecret / token secondario: t2\nData di scadenza: 2027-01-01');
  });
  it('PIN, nota sicura e credenziali multiple non perdono nessun valore', () => {
    expect(toExportRow(e('pin', 'P', { descrizione: 'Visa', pin: '1234' }))).toMatchObject({
      password: '1234',
      note: 'Descrizione: Visa',
    });
    expect(toExportRow(e('nota_sicura', 'N', { contenuto: 'codici' })).note).toBe(
      'Contenuto: codici',
    );
    const m = toExportRow(
      e('credenziali_multiple', 'M', {
        username: 'u',
        password: 'p',
        codice_utente: 'U1',
        codice_seriale: 'S1',
        pin: '99',
      }),
    );
    expect(m.password).toBe('p');
    expect(m.note).toContain('Codice utente: U1');
    expect(m.note).toContain('Codice seriale: S1');
    expect(m.note).toContain('PIN: 99');
  });
  it('neutralizza le formule e protegge ; virgolette e a capo; si rilegge con il nostro importatore', () => {
    const csv = buildPlainCsv([
      e('login', '=SOMMA(1)', { username: '@u', password: '-x', note: 'riga1\nriga "2"' }),
      e('login', 'Normale', { url: 'https://a.it', username: 'u', password: 'a;b,c' }),
    ]);
    expect(csv).toContain("'=SOMMA(1);;'@u;'-x;");
    const r = readPasswordCsv(csv);
    expect(r.formatError).toBeUndefined();
    expect(r.records.map((x) => [x.name, x.password])).toEqual([
      ["'=SOMMA(1)", "'-x"],
      ['Normale', 'a;b,c'],
    ]);
    expect(r.records[0]!.note).toBe('riga1\nriga "2"');
  });
});
