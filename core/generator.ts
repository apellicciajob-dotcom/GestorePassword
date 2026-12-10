/**
 * Generatore di password. Usa SOLO il CSPRNG del sistema (`crypto.getRandomValues`):
 * mai Math.random (vietato anche dal lint). Indipendente dalla piattaforma.
 *
 * Garanzie:
 *  - ogni carattere è scelto in modo uniforme (campionamento per rifiuto: nessun bias da modulo);
 *  - se una classe è attiva, la password contiene almeno un carattere di quella classe;
 *  - l'ordine finale è rimescolato con Fisher-Yates (stessa fonte casuale).
 */
import { VaultError } from './crypto/errors';
import { tr } from './i18n';

export interface GeneratorOptions {
  length: number;
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  /** Esclude i caratteri facilmente confondibili: I l 1 | O 0 o. */
  excludeAmbiguous: boolean;
}

export const MIN_LENGTH = 8;
export const MAX_LENGTH = 64;

export const DEFAULT_OPTIONS: GeneratorOptions = {
  length: 20,
  lower: true,
  upper: true,
  digits: true,
  symbols: true,
  excludeAmbiguous: false,
};

const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?';
const AMBIGUOUS = new Set('Il1|O0o');

function bad(message: string): VaultError {
  return new VaultError('INVALID_INPUT', message);
}

/** Intero uniforme in [0, max) dal CSPRNG, per rifiuto dei valori che causerebbero bias. */
export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max < 1 || max > 2 ** 32)
    throw new RangeError('max fuori intervallo');
  if (max === 1) return 0;
  const range = 2 ** 32;
  const limit = range - (range % max); // multiplo di max più grande contenuto nell'intervallo
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % max;
  }
}

/** Gli insiemi di caratteri attivi, già privi degli ambigui se richiesto. */
export function activePools(o: GeneratorOptions): string[] {
  const pools = [
    o.lower && LOWER,
    o.upper && UPPER,
    o.digits && DIGITS,
    o.symbols && SYMBOLS,
  ].filter((p): p is string => typeof p === 'string');
  return o.excludeAmbiguous
    ? pools.map((p) => [...p].filter((c) => !AMBIGUOUS.has(c)).join(''))
    : pools;
}

export function validateOptions(o: GeneratorOptions): void {
  if (!Number.isInteger(o.length) || o.length < MIN_LENGTH || o.length > MAX_LENGTH) {
    throw bad(
      tr('La lunghezza deve essere un numero intero tra {{min}} e {{max}}.', {
        min: MIN_LENGTH,
        max: MAX_LENGTH,
      }),
    );
  }
  const pools = activePools(o);
  if (pools.length === 0) throw bad('Seleziona almeno un tipo di caratteri.');
  if (o.length < pools.length)
    throw bad('La lunghezza è troppo corta per i tipi di caratteri scelti.');
}

/** Entropia teorica in bit: lunghezza × log2(dimensione dell'alfabeto). Stima (leggermente ottimistica) con classi obbligatorie. */
export function generatorEntropyBits(o: GeneratorOptions): number {
  validateOptions(o);
  const size = activePools(o).reduce((n, p) => n + p.length, 0);
  return Math.round(o.length * Math.log2(size));
}

export function generatePassword(options: GeneratorOptions = DEFAULT_OPTIONS): string {
  validateOptions(options);
  const pools = activePools(options);
  const all = pools.join('');
  const chars: string[] = [];
  // Un carattere garantito per ogni classe attiva...
  for (const p of pools) chars.push(p[randomInt(p.length)]);
  // ...il resto dall'unione di tutte.
  while (chars.length < options.length) chars.push(all[randomInt(all.length)]);
  // Fisher-Yates: le posizioni dei caratteri garantiti non sono prevedibili.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}
