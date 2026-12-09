/** Impostazioni dell'utente (non sensibili) e loro validazione. Indipendente dalla piattaforma. */
import { VaultError } from './crypto/errors';

export interface Settings {
  /** Minuti di inattività dopo i quali il vault si blocca da solo. */
  autoLockMinutes: number;
  /** Quanti giorni prima della scadenza avvisare (voci con data di scadenza). */
  expiryWarningDays: number;
  /** Scorciatoia globale che blocca subito il vault (formato Electron, es. "Ctrl+Alt+L"); "" = disattivata. */
  lockShortcut: string;
}

export const AUTO_LOCK_MIN = 1;
export const AUTO_LOCK_MAX = 120;

export const EXPIRY_WARN_MIN = 1;
export const EXPIRY_WARN_MAX = 365;

export const DEFAULT_LOCK_SHORTCUT = 'Ctrl+Alt+L';

export const DEFAULT_SETTINGS: Settings = {
  autoLockMinutes: 5,
  expiryWarningDays: 30,
  lockShortcut: DEFAULT_LOCK_SHORTCUT,
};

const MODIFIERS = new Set(['Ctrl', 'Alt', 'Shift', 'Super']);
const KEY = /^([A-Z0-9]|F([1-9]|1[0-9]|2[0-4]))$/;

/**
 * Una scorciatoia valida ha 1-3 modificatori distinti e un tasto (lettera, cifra, F1-F24). Serve almeno
 * Ctrl, Alt o Super: con il solo Shift si bloccherebbe la digitazione normale delle maiuscole.
 */
export function isValidShortcut(s: unknown): s is string {
  if (s === '') return true;
  if (typeof s !== 'string' || s.length > 40) return false;
  const parts = s.split('+');
  const key = parts.pop() ?? '';
  if (!KEY.test(key) || parts.length < 1 || parts.length > 3) return false;
  if (new Set(parts).size !== parts.length || !parts.every((p) => MODIFIERS.has(p))) return false;
  return parts.some((p) => p !== 'Shift');
}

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
  const sc = next.lockShortcut;
  if (!isValidShortcut(sc)) {
    throw new VaultError(
      'INVALID_INPUT',
      'Scorciatoia non valida: usa almeno Ctrl, Alt o Super più una lettera, una cifra o un tasto F (es. Ctrl+Alt+L).',
    );
  }
  return { autoLockMinutes: m, expiryWarningDays: d, lockShortcut: sc };
}

/** Come mergeSettings ma non lancia: valori salvati non validi tornano ai default. */
export function safeSettings(raw: unknown): Settings {
  try {
    return mergeSettings(DEFAULT_SETTINGS, raw as Partial<Settings>);
  } catch {
    return DEFAULT_SETTINGS;
  }
}
