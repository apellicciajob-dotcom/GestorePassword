/**
 * Generatore di passphrase ("corallo-verde-tavolo-92"). Usa SOLO il CSPRNG (randomInt a rifiuto, senza bias).
 * L'entropia è quella reale: parole·log2(N parole) + 6,64 bit per il numero finale facoltativo.
 * La maiuscola iniziale e il separatore non aggiungono entropia e non vengono contati.
 */
import { VaultError } from './crypto/errors';
import { tr } from './i18n';
import { randomInt } from './generator';

export const PASSPHRASE_MIN_WORDS = 4;
export const PASSPHRASE_MAX_WORDS = 12;
export const PASSPHRASE_DEFAULT_WORDS = 6;
/** Sotto questa entropia l'interfaccia avvisa che la passphrase è corta. */
export const PASSPHRASE_WARN_BITS = 60;

export interface PassphraseOptions {
  words: number;
  /** 0-3 caratteri non alfanumerici ASCII (es. "-", " ", ".", "_"). */
  separator: string;
  /** Prima lettera di ogni parola maiuscola. */
  capitalize: boolean;
  /** Aggiunge un numero di due cifre in coda. */
  addNumber: boolean;
}

export const DEFAULT_PASSPHRASE: PassphraseOptions = {
  words: PASSPHRASE_DEFAULT_WORDS,
  separator: '-',
  capitalize: false,
  addNumber: true,
};

const bad = (m: string) => new VaultError('INVALID_INPUT', m);

function validate(o: PassphraseOptions, listSize: number): void {
  if (
    !Number.isInteger(o.words) ||
    o.words < PASSPHRASE_MIN_WORDS ||
    o.words > PASSPHRASE_MAX_WORDS
  ) {
    throw bad(
      tr('Le parole devono essere tra {{min}} e {{max}}.', {
        min: PASSPHRASE_MIN_WORDS,
        max: PASSPHRASE_MAX_WORDS,
      }),
    );
  }
  if (
    typeof o.separator !== 'string' ||
    o.separator.length > 3 ||
    !/^[\x20-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]*$/.test(o.separator)
  ) {
    throw bad('Il separatore può avere fino a 3 simboli (nessuna lettera o cifra).');
  }
  if (listSize < 1024) throw bad('Lista di parole troppo piccola.');
}

export function passphraseEntropyBits(o: PassphraseOptions, listSize: number): number {
  validate(o, listSize);
  return o.words * Math.log2(listSize) + (o.addNumber ? Math.log2(100) : 0);
}

export function generatePassphrase(o: PassphraseOptions, list: readonly string[]): string {
  validate(o, list.length);
  const parts: string[] = [];
  for (let i = 0; i < o.words; i++) {
    const w = list[randomInt(list.length)]!;
    parts.push(o.capitalize ? w.charAt(0).toUpperCase() + w.slice(1) : w);
  }
  if (o.addNumber) parts.push(String(randomInt(100)).padStart(2, '0'));
  return parts.join(o.separator);
}
