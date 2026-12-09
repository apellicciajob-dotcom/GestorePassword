/**
 * Formato e logica del vault cifrato (v1). Indipendente dalla piattaforma.
 *
 * Gerarchia di chiavi:
 *   password --scrypt--> K_pw ──unwrap──> S            (fase 1: "master password corretta?")
 *   S + segreto_dispositivo --HKDF--> K_main ──unwrap──> VMK    (fase 2: secondo fattore)
 *   S + recovery key        --HKDF--> K_rec  ──unwrap──> VMK    (sostituisce SOLO il dispositivo)
 *   VMK --AES-256-GCM--> dati del vault
 *
 * - Il segreto del dispositivo (Windows Hello / Android Keystore) arriva dall'adapter della
 *   piattaforma ed è obbligatorio se `deviceFactor` è true. Senza di esso il file è inutilizzabile.
 * - La recovery key serve se il dispositivo è perso; richiede comunque la master password.
 * - Cambiare password rifà solo la fase 1: S, VMK e dati restano invariati.
 *
 * Compromesso noto: la fase 1 permette di verificare la password PRIMA di chiedere il secondo
 * fattore (come da requisito UX), ma consente a chi ha il file di provare password offline
 * (costo scrypt N=2^17). I dati restano comunque indecifrabili senza il segreto del dispositivo.
 */
import { concat, fromBase64, randomBytes, toBase64, utf8, wipe, type Bytes } from './bytes';
import { VaultError } from './errors';
import {
  deriveFromPassword,
  hkdf,
  newKdfParams,
  open,
  seal,
  validateKdf,
  type KdfParams,
  type SealedBox,
} from './primitives';
import { generateRecoveryKey, parseRecoveryKey } from './recoveryKey';

const FORMAT = 'vaultpersonale';
const VERSION = 1;
const AAD_STAGE1 = 'vp/v1/stage1';
const AAD_MAIN = 'vp/v1/main';
const AAD_RECOVERY = 'vp/v1/recovery';

interface VaultFile {
  format: typeof FORMAT;
  version: typeof VERSION;
  kdf: KdfParams;
  /** true se lo sblocco richiede il segreto del dispositivo (secondo fattore attivo). */
  deviceFactor: boolean;
  /** Challenge casuale (base64) che l'adapter del dispositivo firma per ottenere il segreto. */
  deviceChallenge: string | null;
  stage1: SealedBox; // S cifrato con K_pw
  main: SealedBox; // VMK cifrata con K_main
  recovery: SealedBox; // VMK cifrata con K_rec
  data: SealedBox; // contenuto del vault cifrato con VMK
}

/** Stato intermedio: password verificata, secondo fattore ancora da fornire. */
export interface PasswordVerified {
  file: VaultFile;
  secret: Bytes;
  /** true se il vault richiede il fattore dispositivo (la UI deve chiamare l'adapter). */
  needsDeviceFactor: boolean;
  /** Challenge da passare all'adapter del dispositivo (null se il fattore non è attivo). */
  deviceChallenge: Bytes | null;
}

/** Vault sbloccato. Contiene chiavi in memoria: chiamare `lockVault` al blocco. */
export interface UnlockedVault {
  file: VaultFile;
  secret: Bytes;
  vmk: Bytes;
  plaintext: Bytes;
}

const dataAad = (f: Pick<VaultFile, 'kdf' | 'deviceFactor' | 'deviceChallenge'>) =>
  `vp/v1/data|${f.deviceFactor ? 1 : 0}|${f.deviceChallenge ?? ''}|${JSON.stringify(f.kdf)}`;

const finalIkm = (secret: Uint8Array, factor: Uint8Array | null) =>
  concat(secret, factor ?? new Uint8Array(0));

function serialize(file: VaultFile): Bytes {
  return utf8(JSON.stringify(file));
}

function parse(bytes: Uint8Array): VaultFile {
  let f: Partial<VaultFile>;
  try {
    f = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new VaultError('CORRUPT', 'file non è JSON valido');
  }
  if (f?.format !== FORMAT) throw new VaultError('CORRUPT', 'formato sconosciuto');
  if (f.version !== VERSION) throw new VaultError('UNSUPPORTED', 'versione non supportata');
  validateKdf(f.kdf);
  if (typeof f.deviceFactor !== 'boolean') throw new VaultError('CORRUPT', 'deviceFactor');
  if (f.deviceFactor ? fromBase64(f.deviceChallenge).length < 32 : f.deviceChallenge !== null) {
    throw new VaultError('CORRUPT', 'deviceChallenge');
  }
  for (const k of ['stage1', 'main', 'recovery', 'data'] as const) {
    if (!f[k] || typeof f[k] !== 'object') throw new VaultError('CORRUPT', k);
  }
  return f as VaultFile;
}

export interface CreateVaultOptions {
  password: string;
  /** Segreto dall'adapter di piattaforma; null = nessun secondo fattore (modalità degradata). */
  deviceSecret: Uint8Array | null;
  /** Il challenge (da `newDeviceChallenge`) con cui è stato ottenuto `deviceSecret`. Obbligatorio se c'è il segreto. */
  deviceChallenge?: Uint8Array;
  /** Contenuto iniziale (già serializzato dal chiamante). */
  plaintext: Uint8Array;
  /** Solo per i test: abbassa N (comunque >= 2^15). */
  kdfN?: number;
}

/** Crea un vault nuovo. `recoveryKey` va mostrata UNA volta all'utente e poi scartata. */
export async function createVault(
  opts: CreateVaultOptions,
): Promise<{ fileBytes: Bytes; recoveryKey: string; vault: UnlockedVault }> {
  if (opts.deviceSecret && opts.deviceSecret.length < 32) {
    throw new VaultError('BAD_SECOND_FACTOR', 'segreto del dispositivo troppo corto');
  }
  const kdf = newKdfParams(opts.kdfN ? { N: opts.kdfN } : {});
  const deviceFactor = opts.deviceSecret !== null;
  if (deviceFactor && (!opts.deviceChallenge || opts.deviceChallenge.length < 32)) {
    throw new VaultError('CORRUPT', 'deviceChallenge mancante');
  }
  const deviceChallenge = deviceFactor ? toBase64(opts.deviceChallenge!) : null;
  const secret = randomBytes(32);
  const vmk = randomBytes(32);
  const rec = generateRecoveryKey();

  const kPw = await deriveFromPassword(opts.password, kdf);
  const kMain = await hkdf(finalIkm(secret, opts.deviceSecret), 'vp/v1/kek/main');
  const kRec = await hkdf(finalIkm(secret, rec.bytes), 'vp/v1/kek/recovery');

  const file: VaultFile = {
    format: FORMAT,
    version: VERSION,
    kdf,
    deviceFactor,
    deviceChallenge,
    stage1: await seal(kPw, secret, AAD_STAGE1),
    main: await seal(kMain, vmk, AAD_MAIN),
    recovery: await seal(kRec, vmk, AAD_RECOVERY),
    data: await seal(vmk, opts.plaintext, dataAad({ kdf, deviceFactor, deviceChallenge })),
  };
  wipe(kPw, kMain, kRec, rec.bytes);
  const plaintext = new Uint8Array(opts.plaintext);
  return {
    fileBytes: serialize(file),
    recoveryKey: rec.text,
    vault: { file, secret, vmk, plaintext },
  };
}

/** Fase 1: verifica la master password. Non rivela nulla sui dati. */
export async function verifyPassword(
  fileBytes: Uint8Array,
  password: string,
): Promise<PasswordVerified> {
  const file = parse(fileBytes);
  const kPw = await deriveFromPassword(password, file.kdf);
  const secret = await open(kPw, file.stage1, AAD_STAGE1);
  wipe(kPw);
  if (!secret) throw new VaultError('BAD_PASSWORD');
  return {
    file,
    secret,
    needsDeviceFactor: file.deviceFactor,
    deviceChallenge: file.deviceChallenge ? fromBase64(file.deviceChallenge) : null,
  };
}

async function finish(
  v: PasswordVerified,
  kek: Bytes,
  box: SealedBox,
  aad: string,
): Promise<UnlockedVault> {
  const vmk = await open(kek, box, aad);
  wipe(kek);
  if (!vmk) throw new VaultError('BAD_SECOND_FACTOR');
  const plaintext = await open(vmk, v.file.data, dataAad(v.file));
  if (!plaintext) throw new VaultError('CORRUPT', 'dati non autenticati');
  return { file: v.file, secret: v.secret, vmk, plaintext };
}

/** Fase 2: secondo fattore del dispositivo (null solo se il vault non lo richiede). */
export async function unlockWithDevice(
  v: PasswordVerified,
  deviceSecret: Uint8Array | null,
): Promise<UnlockedVault> {
  if (v.file.deviceFactor && !deviceSecret) throw new VaultError('SECOND_FACTOR_REQUIRED');
  if (!v.file.deviceFactor && deviceSecret) throw new VaultError('BAD_SECOND_FACTOR');
  const kek = await hkdf(finalIkm(v.secret, deviceSecret), 'vp/v1/kek/main');
  return finish(v, kek, v.file.main, AAD_MAIN);
}

/** Fase 2 alternativa: recovery key al posto del dispositivo (la password serve comunque). */
export async function unlockWithRecoveryKey(
  v: PasswordVerified,
  recoveryKey: string,
): Promise<UnlockedVault> {
  const rk = parseRecoveryKey(recoveryKey);
  const kek = await hkdf(finalIkm(v.secret, rk), 'vp/v1/kek/recovery');
  wipe(rk);
  return finish(v, kek, v.file.recovery, AAD_RECOVERY);
}

/** Cifra un nuovo contenuto con la stessa chiave e un nonce nuovo; restituisce il file da scrivere. */
export async function sealVault(vault: UnlockedVault, plaintext: Uint8Array): Promise<Bytes> {
  const data = await seal(vault.vmk, plaintext, dataAad(vault.file));
  vault.file = { ...vault.file, data };
  vault.plaintext = new Uint8Array(plaintext);
  return serialize(vault.file);
}

/** Cambia la master password (nuovo salt). Dati, VMK e recovery key restano validi. */
export async function changePassword(
  vault: UnlockedVault,
  newPassword: string,
  kdfN?: number,
): Promise<Bytes> {
  const kdf = newKdfParams(kdfN ? { N: kdfN } : {});
  const kPw = await deriveFromPassword(newPassword, kdf);
  const stage1 = await seal(kPw, vault.secret, AAD_STAGE1);
  wipe(kPw);
  // I dati sono legati ai parametri KDF tramite l'AAD: vanno ricifrati con il nuovo `kdf`.
  const next: VaultFile = { ...vault.file, kdf, stage1 };
  next.data = await seal(vault.vmk, vault.plaintext, dataAad(next));
  vault.file = next;
  return serialize(next);
}

/** Azzera le chiavi e il contenuto in memoria (best effort). */
export function lockVault(vault: UnlockedVault | PasswordVerified): void {
  wipe(vault.secret);
  if ('vmk' in vault) wipe(vault.vmk, vault.plaintext);
}

/** Challenge casuale (32 byte) da firmare con il fattore del dispositivo; uno per vault. */
export function newDeviceChallenge(): Bytes {
  return randomBytes(32);
}
