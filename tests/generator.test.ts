import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_OPTIONS,
  activePools,
  generatePassword,
  generatorEntropyBits,
  randomInt,
  type GeneratorOptions,
} from '../core';

const opts = (o: Partial<GeneratorOptions> = {}): GeneratorOptions => ({
  ...DEFAULT_OPTIONS,
  ...o,
});
afterEach(() => vi.restoreAllMocks());

describe('generatore: criteri rispettati', () => {
  it('default: lunghezza 20 con tutte le classi', () => {
    for (let i = 0; i < 200; i++) {
      const p = generatePassword();
      expect(p).toHaveLength(20);
      expect(p).toMatch(/[a-z]/);
      expect(p).toMatch(/[A-Z]/);
      expect(p).toMatch(/[0-9]/);
      expect(p).toMatch(/[^A-Za-z0-9]/);
    }
  });

  it('rispetta lunghezze minima e massima e le classi scelte', () => {
    expect(generatePassword(opts({ length: 8 }))).toHaveLength(8);
    expect(generatePassword(opts({ length: 64 }))).toHaveLength(64);
    for (let i = 0; i < 100; i++) {
      expect(generatePassword(opts({ upper: false, symbols: false, digits: false }))).toMatch(
        /^[a-z]{20}$/,
      );
      expect(generatePassword(opts({ lower: false, upper: false, symbols: false }))).toMatch(
        /^[0-9]{20}$/,
      );
      expect(generatePassword(opts({ lower: false, digits: false, symbols: false }))).toMatch(
        /^[A-Z]{20}$/,
      );
    }
  });

  it('con tutte e quattro le classi attive, ogni password ne contiene almeno una per classe (anche a lunghezza 8)', () => {
    for (let i = 0; i < 500; i++) {
      const p = generatePassword(opts({ length: 8 }));
      expect(/[a-z]/.test(p) && /[A-Z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p)).toBe(
        true,
      );
    }
  });

  it('esclude i caratteri ambigui quando richiesto', () => {
    for (let i = 0; i < 300; i++) {
      expect(generatePassword(opts({ excludeAmbiguous: true, length: 64 }))).not.toMatch(
        /[Il1|O0o]/,
      );
    }
    expect(activePools(opts({ excludeAmbiguous: true })).join('')).not.toMatch(/[Il1|O0o]/);
  });

  it('opzioni non valide -> errore con messaggio chiaro', () => {
    expect(() => generatePassword(opts({ length: 7 }))).toThrow(/tra 8 e 64/);
    expect(() => generatePassword(opts({ length: 65 }))).toThrow(/tra 8 e 64/);
    expect(() => generatePassword(opts({ length: 12.5 }))).toThrow();
    expect(() =>
      generatePassword(opts({ lower: false, upper: false, digits: false, symbols: false })),
    ).toThrow(/almeno un tipo/);
  });
});

describe('generatore: casualità e CSPRNG', () => {
  it('usa crypto.getRandomValues e non Math.random', () => {
    const grv = vi.spyOn(globalThis.crypto, 'getRandomValues');
    const mr = vi.spyOn(Math, 'random');
    generatePassword();
    expect(grv).toHaveBeenCalled();
    expect(mr).not.toHaveBeenCalled();
  });

  it('randomInt è uniforme (nessun bias): chi-quadro su 7 valori', () => {
    const N = 70_000,
      k = 7,
      counts = new Array<number>(k).fill(0);
    for (let i = 0; i < N; i++) counts[randomInt(k)]++;
    const expected = N / k;
    const chi2 = counts.reduce((s, c) => s + (c - expected) ** 2 / expected, 0);
    expect(Math.min(...counts)).toBeGreaterThan(0);
    expect(chi2).toBeLessThan(30); // gradi di libertà 6: p≈0.00004 a 30; un generatore sano sta ben sotto
  });

  it('il rifiuto elimina il bias: con un generatore pilotato i valori oltre il limite vengono scartati', () => {
    // max=3: limite = 2^32 - (2^32 % 3) = 4294967295; il valore 4294967295 va scartato.
    const seq = [4294967295, 4];
    let i = 0;
    vi.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation(((a: Uint32Array) => {
      a[0] = seq[i++];
      return a;
    }) as never);
    expect(randomInt(3)).toBe(1); // 4 % 3, dopo aver scartato il primo
    expect(i).toBe(2);
  });

  it('password diverse a ogni chiamata e posizione delle classi non prevedibile', () => {
    const set = new Set(Array.from({ length: 500 }, () => generatePassword()));
    expect(set.size).toBe(500);
    const firstIsLower = Array.from({ length: 2000 }, () =>
      /^[a-z]/.test(generatePassword()),
    ).filter(Boolean).length;
    expect(firstIsLower).toBeGreaterThan(2000 * 0.2); // ~26/79 ≈ 33%
    expect(firstIsLower).toBeLessThan(2000 * 0.5);
  });

  it('entropia teorica: 20 caratteri su 79 simboli ≈ 126 bit; scende con meno classi', () => {
    expect(generatorEntropyBits(opts())).toBeGreaterThan(120);
    expect(generatorEntropyBits(opts({ symbols: false, upper: false, digits: false }))).toBe(94); // 20*log2(26)
    expect(generatorEntropyBits(opts({ length: 64 }))).toBeGreaterThan(
      generatorEntropyBits(opts({ length: 8 })),
    );
  });
});
