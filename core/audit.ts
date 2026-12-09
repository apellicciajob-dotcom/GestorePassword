/**
 * Audit delle password: duplicate, deboli, vecchie. Solo SEGNALAZIONE, nessuna azione automatica.
 * Puro e senza I/O. Gira nel processo principale: il risultato non contiene mai password.
 */
import { estimateStrength } from './strength';
import { isTrashed, type VaultEntry } from './vault/model';

/** Sotto questa entropia stimata una password è considerata debole. */
export const WEAK_BITS = 60;
/** Una password non cambiata da più di questo tempo è "vecchia". */
export const OLD_YEARS = 2;
const YEAR_MS = 365.25 * 86_400_000;

// Password notissime (italiane e internazionali): sono deboli a prescindere dalla lunghezza apparente.
const COMMON = new Set(
  (
    'password,password1,password123,passw0rd,qwerty,qwerty123,qwertyuiop,azerty,123456,1234567,12345678,123456789,' +
    '1234567890,0123456789,111111,000000,654321,abc123,abcd1234,iloveyou,admin,administrator,letmein,welcome,login,' +
    'monkey,dragon,master,sunshine,princess,football,baseball,superman,batman,trustno1,shadow,michael,jennifer,' +
    'ciao,ciao123,ciaociao,password2024,password2025,password2026,italia,italia1,roma,milano,juventus,inter,milan,' +
    'napoli,forzaroma,forzainter,amore,amore123,tiamo,tvb,tvtb,mamma,papa,famiglia,giulia,francesco,alessandro,' +
    'andrea,marco,luca,giuseppe,giovanni,salve,benvenuto,prova,prova123,test,test123,pippo,pluto,paperino,' +
    'qazwsx,zaq12wsx,1q2w3e4r,1qaz2wsx,q1w2e3r4,asdfgh,asdfghjkl,zxcvbn,zxcvbnm,qwe123,admin123,root,toor'
  ).split(','),
);

function normalizeCommon(p: string): string {
  // "Password!" / "password1" / "PASSWORD2024" -> password: si tolgono maiuscole e code di cifre/simboli.
  return p.toLowerCase().replace(/[\d!@#$%^&*()\-_=+.?]+$/, '');
}

export function isCommonPassword(p: string): boolean {
  const lower = p.toLowerCase();
  return COMMON.has(lower) || COMMON.has(normalizeCommon(p));
}

export interface AuditRef {
  id: string;
  name: string;
  type: VaultEntry['type'];
  icon?: string;
}
export interface AuditReport {
  /** Quante voci con una password sono state controllate. */
  checked: number;
  /** Gruppi di voci che condividono la stessa password. */
  duplicates: { entries: AuditRef[] }[];
  weak: (AuditRef & { bits: number; reason: 'comune' | 'entropia' })[];
  old: (AuditRef & { years: number })[];
}

/** Voci con un campo `password` (login e credenziali multiple); PIN e codici non fanno parte dell'audit. */
export function auditEntries(entries: VaultEntry[], now: number): AuditReport {
  const withPw = entries.filter((e) => !isTrashed(e) && (e.fields.password ?? '') !== '');
  const ref = (e: VaultEntry): AuditRef => ({ id: e.id, name: e.name, type: e.type, icon: e.icon });

  const groups = new Map<string, VaultEntry[]>();
  for (const e of withPw) {
    const k = e.fields.password!;
    groups.set(k, [...(groups.get(k) ?? []), e]);
  }
  const duplicates = [...groups.values()]
    .filter((g) => g.length > 1)
    .map((g) => ({
      entries: g
        .map(ref)
        .sort((a, b) => a.name.localeCompare(b.name, 'it', { sensitivity: 'base' })),
    }))
    .sort((a, b) => b.entries.length - a.entries.length);

  const weak: AuditReport['weak'] = [];
  const old: AuditReport['old'] = [];
  for (const e of withPw) {
    const pw = e.fields.password!;
    const bits = estimateStrength(pw).bits;
    if (isCommonPassword(pw)) weak.push({ ...ref(e), bits, reason: 'comune' });
    else if (bits < WEAK_BITS) weak.push({ ...ref(e), bits, reason: 'entropia' });
    // Età: data dell'ultimo cambio password; per le voci senza data, quella di creazione.
    const since = e.passwordChangedAt ?? e.createdAt;
    const years = (now - since) / YEAR_MS;
    if (years >= OLD_YEARS) old.push({ ...ref(e), years: Math.floor(years * 10) / 10 });
  }
  weak.sort((a, b) => a.bits - b.bits);
  old.sort((a, b) => b.years - a.years);
  return { checked: withPw.length, duplicates, weak, old };
}
