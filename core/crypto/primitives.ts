/** Primitive crittografiche: AES-256-GCM e HKDF-SHA256 (WebCrypto), scrypt (@noble/hashes). */
import { scryptAsync } from '@noble/hashes/scrypt.js';
import { fromBase64, randomBytes, toBase64, utf8, type Bytes } from './bytes';
import { VaultError } from './errors';

/** Cassetta AEAD serializzabile: nonce (12 byte) + testo cifrato con tag GCM. */
export interface SealedBox {
  n: string;
  c: string;
}

export interface KdfParams {
  alg: 'scrypt';
  N: number;
  r: number;
  p: number;
  /** Salt casuale, base64. */
  salt: string;
}

// Parametri approvati: N=2^17, r=8, p=1 (128 MiB).
export const DEFAULT_SCRYPT = { N: 2 ** 17, r: 8, p: 1 } as const;
// Limiti accettati in lettura: impediscono sia il downgrade (file manomesso con costo basso)
// sia il DoS (parametri enormi).
const MIN_LOG2_N = 15;
const MAX_LOG2_N = 20;

export function validateKdf(kdf: unknown): asserts kdf is KdfParams {
  const k = kdf as Partial<KdfParams> | null;
  if (!k || typeof k !== 'object' || k.alg !== 'scrypt') throw new VaultError('UNSUPPORTED', 'KDF');
  const { N, r, p } = k;
  if (!Number.isInteger(N) || !Number.isInteger(r) || !Number.isInteger(p)) {
    throw new VaultError('CORRUPT', 'parametri KDF non numerici');
  }
  const log2N = Math.log2(N as number);
  if (!Number.isInteger(log2N) || log2N < MIN_LOG2_N) {
    throw new VaultError('WEAK_PARAMS', 'N troppo basso o non potenza di 2');
  }
  if (log2N > MAX_LOG2_N || r !== 8 || p !== 1) {
    throw new VaultError('WEAK_PARAMS', 'parametri KDF fuori dai limiti');
  }
  if (fromBase64(k.salt).length < 16) throw new VaultError('WEAK_PARAMS', 'salt troppo corto');
}

export function newKdfParams(overrides: Partial<Pick<KdfParams, 'N'>> = {}): KdfParams {
  return {
    alg: 'scrypt',
    ...DEFAULT_SCRYPT,
    ...overrides,
    salt: toBase64(randomBytes(16)),
  };
}

/** scrypt(password, salt) -> 32 byte. La password è normalizzata NFKC. */
export async function deriveFromPassword(password: string, kdf: KdfParams): Promise<Bytes> {
  validateKdf(kdf);
  const pw = utf8(password.normalize('NFKC'));
  const out = await scryptAsync(pw, fromBase64(kdf.salt), {
    N: kdf.N,
    r: kdf.r,
    p: kdf.p,
    dkLen: 32,
    maxmem: 2 ** 31,
  });
  pw.fill(0);
  return new Uint8Array(out);
}

/** HKDF-SHA256 -> 32 byte, con separazione di dominio tramite `info`. */
export async function hkdf(ikm: Uint8Array, info: string): Promise<Bytes> {
  const base = await crypto.subtle.importKey('raw', ikm as Bytes, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: utf8(info) },
    base,
    256,
  );
  return new Uint8Array(bits);
}

async function aesKey(raw: Uint8Array, usage: 'encrypt' | 'decrypt'): Promise<CryptoKey> {
  if (raw.length !== 32) throw new VaultError('CORRUPT', 'chiave di lunghezza errata');
  return crypto.subtle.importKey('raw', raw as Bytes, 'AES-GCM', false, [usage]);
}

/** Cifra con AES-256-GCM, nonce casuale nuovo a ogni chiamata, `aad` autenticato. */
export async function seal(
  key: Uint8Array,
  plaintext: Uint8Array,
  aad: string,
): Promise<SealedBox> {
  const nonce = randomBytes(12);
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: nonce, additionalData: utf8(aad), tagLength: 128 },
    await aesKey(key, 'encrypt'),
    plaintext as Bytes,
  );
  return { n: toBase64(nonce), c: toBase64(new Uint8Array(ct)) };
}

/** Decifra e verifica il tag. Lancia `null`-safe: restituisce undefined se l'autenticazione fallisce. */
export async function open(
  key: Uint8Array,
  box: SealedBox,
  aad: string,
): Promise<Bytes | undefined> {
  const nonce = fromBase64(box?.n);
  const ct = fromBase64(box?.c);
  if (nonce.length !== 12 || ct.length < 16) throw new VaultError('CORRUPT', 'cassetta non valida');
  try {
    const pt = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: nonce, additionalData: utf8(aad), tagLength: 128 },
      await aesKey(key, 'decrypt'),
      ct,
    );
    return new Uint8Array(pt);
  } catch {
    return undefined; // tag non valido: chiave errata o dati manomessi
  }
}
