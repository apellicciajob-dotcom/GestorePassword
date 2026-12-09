import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PASSPHRASE,
  PASSPHRASE_MAX_WORDS,
  PASSPHRASE_MIN_WORDS,
  WORDLIST_IT,
  generatePassphrase,
  passphraseEntropyBits,
} from '../core';

describe('lista di parole italiane (BIP-39)', () => {
  it('è identica al file originale: 2048 parole, SHA-256 verificato', () => {
    expect(WORDLIST_IT).toHaveLength(2048);
    const text = `${WORDLIST_IT.join('\n')}\n`;
    expect(createHash('sha256').update(text).digest('hex')).toBe(
      'd392c49fdb700a24cd1fceb237c1f65dcc128f6b34a8aacb58b59384b5c648c2',
    );
  });
  it('parole univoche, minuscole a-z, 4-9 lettere, prime 4 lettere distintive', () => {
    expect(new Set(WORDLIST_IT).size).toBe(2048);
    expect(WORDLIST_IT.every((w) => /^[a-z]{4,9}$/.test(w))).toBe(true);
    expect(new Set(WORDLIST_IT.map((w) => w.slice(0, 4))).size).toBe(2048);
  });
});

describe('generatore di passphrase', () => {
  const words = (p: string, sep: string, n: boolean) =>
    n ? p.split(sep).slice(0, -1) : p.split(sep);
  it('parole dalla lista, separatore e numero finale', () => {
    const p = generatePassphrase(DEFAULT_PASSPHRASE, WORDLIST_IT);
    const parts = p.split('-');
    expect(parts).toHaveLength(7);
    expect(parts.slice(0, 6).every((w) => WORDLIST_IT.includes(w))).toBe(true);
    expect(parts[6]).toMatch(/^\d{2}$/);
  });
  it('lunghezza e separatore configurabili; iniziali maiuscole; senza numero', () => {
    const p = generatePassphrase(
      { words: 4, separator: '. ', capitalize: true, addNumber: false },
      WORDLIST_IT,
    );
    const w = words(p, '. ', false);
    expect(w).toHaveLength(4);
    expect(w.every((x) => /^[A-Z][a-z]+$/.test(x) && WORDLIST_IT.includes(x.toLowerCase()))).toBe(
      true,
    );
    expect(
      generatePassphrase(
        { words: 5, separator: '', capitalize: false, addNumber: false },
        WORDLIST_IT,
      ),
    ).toMatch(/^[a-z]+$/);
  });
  it('entropia reale: 11 bit a parola + 6,64 per il numero', () => {
    expect(passphraseEntropyBits({ ...DEFAULT_PASSPHRASE, addNumber: false }, 2048)).toBeCloseTo(
      66,
      5,
    );
    expect(passphraseEntropyBits(DEFAULT_PASSPHRASE, 2048)).toBeCloseTo(66 + Math.log2(100), 5);
    expect(
      passphraseEntropyBits(
        { words: 4, separator: '-', capitalize: false, addNumber: false },
        2048,
      ),
    ).toBe(44);
  });
  it('opzioni non valide rifiutate', () => {
    const o = DEFAULT_PASSPHRASE;
    expect(() =>
      generatePassphrase({ ...o, words: PASSPHRASE_MIN_WORDS - 1 }, WORDLIST_IT),
    ).toThrow(/parole/);
    expect(() =>
      generatePassphrase({ ...o, words: PASSPHRASE_MAX_WORDS + 1 }, WORDLIST_IT),
    ).toThrow(/parole/);
    expect(() => generatePassphrase({ ...o, words: 5.5 }, WORDLIST_IT)).toThrow();
    expect(() => generatePassphrase({ ...o, separator: 'ab' }, WORDLIST_IT)).toThrow(/separatore/);
    expect(() => generatePassphrase({ ...o, separator: '----' }, WORDLIST_IT)).toThrow(
      /separatore/,
    );
    expect(() => generatePassphrase({ ...o, separator: '1' }, WORDLIST_IT)).toThrow(/separatore/);
    expect(() => generatePassphrase(o, ['solo', 'due'])).toThrow(/troppo piccola/);
  });
  it('scelta uniforme: tutte le parole della lista escono e nessuna è privilegiata', () => {
    const counts = new Map<string, number>();
    const small = WORDLIST_IT.slice(0, 1024);
    for (let i = 0; i < 20000; i++) {
      for (const w of generatePassphrase(
        { words: 4, separator: ' ', capitalize: false, addNumber: false },
        small,
      ).split(' ')) {
        counts.set(w, (counts.get(w) ?? 0) + 1);
      }
    }
    // 80000 estrazioni su 1024 parole: media ~78; tutte presenti e nessuna oltre 3x la media.
    expect(counts.size).toBe(1024);
    expect(Math.max(...counts.values())).toBeLessThan(78 * 3);
    expect(Math.min(...counts.values())).toBeGreaterThan(78 / 3);
  });
  it('due passphrase consecutive sono diverse', () => {
    expect(generatePassphrase(DEFAULT_PASSPHRASE, WORDLIST_IT)).not.toBe(
      generatePassphrase(DEFAULT_PASSPHRASE, WORDLIST_IT),
    );
  });
});
