/**
 * File di backup `.vpbackup`: l'intero contenuto del vault cifrato con una chiave derivata da una password
 * (scrypt + AES-256-GCM). È indipendente dal vault: serve solo la password, non il file `vault.enc`
 * né il secondo fattore, così un backup si può ripristinare anche su un altro PC.
 *
 * Formato JSON: { format, version, createdAt, kdf, box }. Intestazione e parametri KDF sono autenticati
 * (AAD): modificarli rende il file non decifrabile.
 */
import { fromBase64, utf8, wipe } from './bytes';
import { VaultError } from './errors';
import {
  deriveFromPassword,
  newKdfParams,
  open,
  seal,
  validateKdf,
  type KdfParams,
  type SealedBox,
} from './primitives';

export const BACKUP_FORMAT = 'vaultpersonale-backup';
export const BACKUP_VERSION = 1;
export const BACKUP_EXTENSION = 'vpbackup';
const MAX_BACKUP_BYTES = 64 * 1024 * 1024;

interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: number;
  createdAt: number;
  kdf: KdfParams;
  box: SealedBox;
}

const aadOf = (version: number, createdAt: number, kdf: KdfParams) =>
  `vp/backup/v${version}|${createdAt}|${kdf.alg}|${kdf.N}|${kdf.r}|${kdf.p}|${kdf.salt}`;

export async function sealBackup(
  plaintext: Uint8Array,
  password: string,
  opts: { now: number; kdfN?: number },
): Promise<Uint8Array> {
  if (typeof password !== 'string' || password.length === 0) {
    throw new VaultError('INVALID_INPUT', 'Password non valida.');
  }
  const kdf = newKdfParams(opts.kdfN ? { N: opts.kdfN } : {});
  const key = await deriveFromPassword(password, kdf);
  try {
    const box = await seal(key, plaintext, aadOf(BACKUP_VERSION, opts.now, kdf));
    const file: BackupFile = {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      createdAt: opts.now,
      kdf,
      box,
    };
    return utf8(JSON.stringify(file));
  } finally {
    wipe(key);
  }
}

function parseBackup(bytes: Uint8Array): BackupFile {
  if (bytes.length > MAX_BACKUP_BYTES) throw new VaultError('CORRUPT', 'backup troppo grande');
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new VaultError('CORRUPT', 'non è un backup');
  }
  const f = raw as Partial<BackupFile> | null;
  if (!f || typeof f !== 'object' || f.format !== BACKUP_FORMAT)
    throw new VaultError('CORRUPT', 'non è un backup');
  if (f.version !== BACKUP_VERSION) {
    throw new VaultError('UNSUPPORTED', 'versione del backup non supportata');
  }
  if (typeof f.createdAt !== 'number' || !f.box)
    throw new VaultError('CORRUPT', 'backup incompleto');
  validateKdf(f.kdf);
  fromBase64(f.box.n); // formato base64 valido
  return f as BackupFile;
}

/**
 * Decifra un backup. Password errata o file manomesso -> BAD_PASSWORD (le due cause non sono
 * distinguibili per costruzione: il tag GCM fallisce nello stesso modo).
 */
export async function openBackup(
  bytes: Uint8Array,
  password: string,
): Promise<{ plaintext: Uint8Array; createdAt: number }> {
  const file = parseBackup(bytes);
  const key = await deriveFromPassword(String(password), file.kdf);
  try {
    const pt = await open(key, file.box, aadOf(file.version, file.createdAt, file.kdf));
    if (!pt) throw new VaultError('BAD_PASSWORD');
    return { plaintext: pt, createdAt: file.createdAt };
  } finally {
    wipe(key);
  }
}

/** Controllo veloce (senza password) che il file sia un backup di questa app. */
export function isBackupFile(bytes: Uint8Array): boolean {
  try {
    parseBackup(bytes);
    return true;
  } catch {
    return false;
  }
}
