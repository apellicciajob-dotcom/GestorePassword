import { describe, expect, it } from 'vitest';
import { adviceFor, buildImportReport, DUPLICATE_REASON } from '../core';

describe('report di importazione (funzione pura)', () => {
  it('neutralizza le formule di Excel e protegge i separatori', () => {
    const r = buildImportReport('f.csv', [
      { line: 3, reason: 'password mancante', name: '=CMD()', url: 'a;b', username: '@x' },
    ]);
    expect(r).toContain(
      '3;password mancante;Compila la colonna Password di questa riga.;\'=CMD();"a;b";\'@x',
    );
  });
  it('ha un BOM, il nome del file e il consiglio giusto per ogni motivo', () => {
    const r = buildImportReport('mio file.xlsx', []);
    expect(r.charCodeAt(0)).toBe(0xfeff);
    expect(r).toContain('mio file.xlsx');
    expect(adviceFor('password mancante')).toMatch(/Password/);
    expect(adviceFor('né nome né URL')).toMatch(/Nome/);
    expect(adviceFor(DUPLICATE_REASON)).toMatch(/Nessuna azione/);
    expect(adviceFor('qualcosa di strano')).toMatch(/Controlla/);
  });
});
