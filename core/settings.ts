/** Impostazioni dell'utente (non sensibili) e loro validazione. Indipendente dalla piattaforma. */
import { VaultError } from './crypto/errors';
import { isLanguageSetting, tr, type LanguageSetting } from './i18n';

export interface Settings {
  /** Secondi di inattività dopo i quali il vault si blocca da solo; 0 = mai (solo blocco manuale). */
  autoLockSeconds: number;
  /** Se vero, minimizzare la finestra blocca subito il vault, a prescindere dal timer. */
  lockOnMinimize: boolean;
  /** Quanti giorni prima della scadenza avvisare (voci con data di scadenza). */
  expiryWarningDays: number;
  /** Scorciatoia globale che blocca subito il vault (formato Electron, es. "Ctrl+Alt+L"); "" = disattivata. */
  lockShortcut: string;
  /** Cartella in cui si apre il salvataggio dei backup; vuota = cartella Download di Windows. */
  backupDir: string;
  /** Lingua dell'interfaccia: 'auto' segue Windows. */
  language: LanguageSetting;
}

/** Valori ammessi per il blocco automatico, in secondi (0 = mai). */
export const AUTO_LOCK_OPTIONS = [30, 60, 120, 300, 0] as const;

export const EXPIRY_WARN_MIN = 1;
export const EXPIRY_WARN_MAX = 365;

export const DEFAULT_LOCK_SHORTCUT = 'Ctrl+Alt+L';

export const DEFAULT_SETTINGS: Settings = {
  autoLockSeconds: 300,
  lockOnMinimize: false,
  expiryWarningDays: 30,
  lockShortcut: DEFAULT_LOCK_SHORTCUT,
  backupDir: '',
  language: 'auto',
};

export const BACKUP_DIR_MAX = 500;

/** Percorso assoluto (unità C:, percorso di rete UNC o radice /) oppure vuoto (= Download). */
export function isValidBackupDir(s: unknown): s is string {
  if (s === '') return true;
  if (typeof s !== 'string' || s.length > BACKUP_DIR_MAX || s.includes(String.fromCharCode(0))) {
    return false;
  }
  return /^([A-Za-z]:[/\x5c]|\x5c\x5c[^/\x5c]|\/)/.test(s);
}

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
  const m = next.autoLockSeconds;
  if (typeof m !== 'number' || !(AUTO_LOCK_OPTIONS as readonly number[]).includes(m)) {
    throw new VaultError(
      'INVALID_INPUT',
      'Il blocco automatico deve essere 30 secondi, 1, 2 o 5 minuti, oppure Mai.',
    );
  }
  if (typeof next.lockOnMinimize !== 'boolean') {
    throw new VaultError('INVALID_INPUT', "L'opzione «blocca alla minimizzazione» non è valida.");
  }
  const d = next.expiryWarningDays;
  if (typeof d !== 'number' || !Number.isInteger(d) || d < EXPIRY_WARN_MIN || d > EXPIRY_WARN_MAX) {
    throw new VaultError(
      'INVALID_INPUT',
      tr(
        "L'anticipo dei promemoria deve essere un numero intero di giorni tra {{min}} e {{max}}.",
        { min: EXPIRY_WARN_MIN, max: EXPIRY_WARN_MAX },
      ),
    );
  }
  const sc = next.lockShortcut;
  if (!isValidShortcut(sc)) {
    throw new VaultError(
      'INVALID_INPUT',
      'Scorciatoia non valida: usa almeno Ctrl, Alt o Super più una lettera, una cifra o un tasto F (es. Ctrl+Alt+L).',
    );
  }
  if (!isValidBackupDir(next.backupDir)) {
    throw new VaultError('INVALID_INPUT', 'La cartella predefinita per i backup non è valida.');
  }
  if (!isLanguageSetting(next.language)) {
    throw new VaultError('INVALID_INPUT', 'La lingua scelta non è valida.');
  }
  return {
    autoLockSeconds: m,
    lockOnMinimize: next.lockOnMinimize,
    expiryWarningDays: d,
    lockShortcut: sc,
    backupDir: next.backupDir,
    language: next.language,
  };
}

/**
 * Vecchie versioni salvavano `autoLockMinutes` (1-120). Si converte nell'opzione più vicina senza allungare
 * l'attesa (mai più di prima): 1 min → 60 s, 3 min → 2 min, 15 min → 5 min (il massimo ora consentito).
 */
function migrateLegacy(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null) return raw;
  const r = { ...(raw as Record<string, unknown>) };
  const legacy = r.autoLockMinutes;
  delete r.autoLockMinutes;
  if (
    r.autoLockSeconds === undefined &&
    typeof legacy === 'number' &&
    Number.isFinite(legacy) &&
    legacy > 0
  ) {
    const secs = legacy * 60;
    const fit = [...AUTO_LOCK_OPTIONS].filter((o) => o > 0 && o <= secs).pop();
    r.autoLockSeconds = fit ?? 30;
  }
  return r;
}

/** Come mergeSettings ma non lancia: valori salvati non validi tornano ai default. */
export function safeSettings(raw: unknown): Settings {
  try {
    return mergeSettings(DEFAULT_SETTINGS, migrateLegacy(raw) as Partial<Settings>);
  } catch {
    return DEFAULT_SETTINGS;
  }
}
