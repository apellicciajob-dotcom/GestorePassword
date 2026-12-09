/** Impostazioni dell'utente (non sensibili) e loro validazione. Indipendente dalla piattaforma. */
import { VaultError } from './crypto/errors';

export interface Settings {
  /** Minuti di inattività dopo i quali il vault si blocca da solo. */
  autoLockMinutes: number;
  /** Quanti giorni prima della scadenza avvisare (voci con data di scadenza). */
  expiryWarningDays: number;
}

export const AUTO_LOCK_MIN = 1;
export const AUTO_LOCK_MAX = 120;

export const EXPIRY_WARN_MIN = 1;
export const EXPIRY_WARN_MAX = 365;

export const DEFAULT_SETTINGS: Settings = { autoLockMinutes: 5, expiryWarningDays: 30 };

/** Unisce `patch` alle impostazioni e convalida; lancia INVALID_INPUT con messaggio in italiano. */
export function mergeSettings(
  base: Settings,
  patch: Partial<Settings> | null | undefined,
): Settings {
  const next = { ...base, ...(patch ?? {}) };
  const m = next.autoLockMinutes;
  if (typeof m !== 'number' || !Number.isInteger(m) || m < AUTO_LOCK_MIN || m > AUTO_LOCK_MAX) {
    throw new VaultError(
      'INVALID_INPUT',
      `Il blocco automatico deve essere un numero intero di minuti tra ${AUTO_LOCK_MIN} e ${AUTO_LOCK_MAX}.`,
    );
  }
  const d = next.expiryWarningDays;
  if (typeof d !== 'number' || !Number.isInteger(d) || d < EXPIRY_WARN_MIN || d > EXPIRY_WARN_MAX) {
    throw new VaultError(
      'INVALID_INPUT',
      `L'anticipo dei promemoria deve essere un numero intero di giorni tra ${EXPIRY_WARN_MIN} e ${EXPIRY_WARN_MAX}.`,
    );
  }
  return { autoLockMinutes: m, expiryWarningDays: d };
}

/** Come mergeSettings ma non lancia: valori salvati non validi tornano ai default. */
export function safeSettings(raw: unknown): Settings {
  try {
    return mergeSettings(DEFAULT_SETTINGS, raw as Partial<Settings>);
  } catch {
    return DEFAULT_SETTINGS;
  }
}
