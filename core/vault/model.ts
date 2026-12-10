/**
 * Modello dati del vault (versione 2) e operazioni pure su di esso: nessun I/O, nessuna dipendenza
 * di piattaforma. Il contenuto serializzato qui è ciò che il formato di core/crypto/vault.ts cifra.
 *
 * Versione 2: ogni voce ha un `type` e un insieme di `fields` descritto dal registro (./types.ts).
 * La versione 1 (solo "login" con campi fissi) viene migrata in memoria alla lettura.
 */
import { VaultError } from '../crypto/errors';
import { tr } from '../i18n';
import { isIconKey } from '../icons';
import { NAME_MAX, fieldDef, isEntryType, typeDef, type EntryType, type FieldDef } from './types';

export interface VaultEntry {
  id: string;
  type: EntryType;
  name: string;
  /** Solo i campi compilati: l'assenza di una chiave equivale a "vuoto". */
  fields: Record<string, string>;
  createdAt: number; // ms since epoch
  updatedAt: number;
  /** Quando il campo `password` è stato impostato/cambiato l'ultima volta (per l'audit). */
  passwordChangedAt?: number;
  /** Categoria/icona scelta dall'utente (chiave di core/icons.ts). Assente = icona del tipo. */
  icon?: string;
  /** Se presente la voce è nel cestino da quel momento (ms). */
  deletedAt?: number;
}

export const TRASH_DAYS = 30;
export const TRASH_MS = TRASH_DAYS * 86_400_000;

export const CURRENT_VERSION = 2;

export interface VaultData {
  version: typeof CURRENT_VERSION;
  entries: VaultEntry[];
}

export interface EntryInput {
  type: EntryType;
  name: string;
  icon?: string;
  fields: Record<string, string>;
}

export function emptyVaultData(): VaultData {
  return { version: CURRENT_VERSION, entries: [] };
}

export function encodeVaultData(data: VaultData): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(data));
}

// ---------------------------------------------------------------------------------------------
// Lettura e migrazione
// ---------------------------------------------------------------------------------------------

const corrupt = (what: string) => new VaultError('CORRUPT', what);
const isStr = (v: unknown): v is string => typeof v === 'string';

/** Voce della versione 1: campi fissi di un "login". */
interface V1Entry {
  id: string;
  name: string;
  url: string;
  username: string;
  password: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

/** v1 -> v2: ogni voce diventa un "login"; nessun dato viene perso o modificato. */
export function migrateV1ToV2(raw: { entries: unknown[] }): VaultData {
  const entries = raw.entries.map((item): VaultEntry => {
    const e = item as Partial<V1Entry> | null;
    const ok =
      e &&
      isStr(e.id) &&
      isStr(e.name) &&
      isStr(e.url) &&
      isStr(e.username) &&
      isStr(e.password) &&
      isStr(e.notes) &&
      typeof e.createdAt === 'number' &&
      typeof e.updatedAt === 'number';
    if (!ok) throw corrupt('voce del vault (v1) non valida');
    const v1 = e as V1Entry;
    const fields: Record<string, string> = {};
    if (v1.url) fields.url = v1.url;
    if (v1.username) fields.username = v1.username;
    if (v1.password) fields.password = v1.password;
    if (v1.notes) fields.note = v1.notes;
    return {
      id: v1.id,
      type: 'login',
      name: v1.name,
      fields,
      createdAt: v1.createdAt,
      updatedAt: v1.updatedAt,
      // L'età reale della password non è nota: la data di creazione è il miglior limite disponibile.
      passwordChangedAt: v1.password ? v1.createdAt : undefined,
    };
  });
  return { version: CURRENT_VERSION, entries };
}

function validateV2(raw: { entries: unknown[] }): VaultData {
  for (const item of raw.entries) {
    const e = item as Partial<VaultEntry> | null;
    const base =
      e &&
      isStr(e.id) &&
      isEntryType(e.type) &&
      isStr(e.name) &&
      e.fields &&
      typeof e.fields === 'object' &&
      !Array.isArray(e.fields) &&
      typeof e.createdAt === 'number' &&
      typeof e.updatedAt === 'number' &&
      (e.passwordChangedAt === undefined || typeof e.passwordChangedAt === 'number') &&
      (e.icon === undefined || isIconKey(e.icon)) &&
      (e.deletedAt === undefined || typeof e.deletedAt === 'number');
    if (!base || !Object.values(e.fields as object).every(isStr))
      throw corrupt('voce del vault non valida');
  }
  return { version: CURRENT_VERSION, entries: raw.entries as VaultEntry[] };
}

/**
 * Decodifica e valida il contenuto decifrato. Restituisce sempre dati v2; `migrated` dice se il
 * file era in un formato precedente (il chiamante deve allora salvare e conservare una copia).
 */
export function decodeVaultData(bytes: Uint8Array): { data: VaultData; migrated: boolean } {
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw corrupt('contenuto del vault non valido');
  }
  const d = raw as { version?: unknown; entries?: unknown } | null;
  if (!d || typeof d !== 'object' || !Array.isArray(d.entries))
    throw corrupt('struttura del vault non valida');
  const body = d as { entries: unknown[] };
  if (d.version === 1) return { data: migrateV1ToV2(body), migrated: true };
  if (d.version === CURRENT_VERSION) return { data: validateV2(body), migrated: false };
  if (typeof d.version === 'number' && d.version > CURRENT_VERSION) {
    throw new VaultError('UNSUPPORTED', 'vault creato da una versione più recente');
  }
  throw corrupt('versione del contenuto non riconosciuta');
}

// ---------------------------------------------------------------------------------------------
// Validazione dell'input dell'utente
// ---------------------------------------------------------------------------------------------

const bad = (message: string) => new VaultError('INVALID_INPUT', message);

function validDate(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
}

function normalizeField(def: FieldDef, raw: unknown): string {
  if (raw === undefined || raw === null) return '';
  if (typeof raw !== 'string')
    throw bad(tr('{{label}}: valore non valido.', { label: tr(def.label) }));
  if ([...raw].length > def.maxLength)
    throw bad(
      tr('{{label}}: massimo {{n}} caratteri.', { label: tr(def.label), n: def.maxLength }),
    );
  if (!def.multiline && /[\r\n]/.test(raw))
    throw bad(tr('{{label}}: non può contenere a capo.', { label: tr(def.label) }));
  // I campi sensibili e multilinea si conservano così come sono (una password può iniziare con uno spazio).
  const value = def.secret || def.multiline ? raw : raw.trim();
  if (def.kind === 'date' && value !== '' && !validDate(value)) {
    throw bad(
      tr('{{label}}: data non valida (usa il formato AAAA-MM-GG).', { label: tr(def.label) }),
    );
  }
  return value;
}

/** Normalizza e valida l'input secondo il registro (lancia INVALID_INPUT con messaggio in italiano). */
export function normalizeInput(input: EntryInput): EntryInput {
  if (!input || typeof input !== 'object') throw bad('Dati non validi.');
  if (!isEntryType(input.type)) throw bad('Tipo di voce non valido.');
  const def = typeDef(input.type);
  if (typeof input.name !== 'string')
    throw bad(tr('{{label}}: valore non valido.', { label: tr(def.nameLabel) }));
  const name = input.name.trim();
  if (name === '') throw bad(tr('Campo obbligatorio: {{label}}.', { label: tr(def.nameLabel) }));
  if ([...name].length > NAME_MAX)
    throw bad(tr('{{label}}: massimo {{n}} caratteri.', { label: tr(def.nameLabel), n: NAME_MAX }));
  const given = input.fields;
  if (!given || typeof given !== 'object' || Array.isArray(given)) throw bad('Campi non validi.');
  for (const key of Object.keys(given)) {
    if (!fieldDef(input.type, key))
      throw bad(tr('Campo non previsto per questo tipo di voce: {{key}}.', { key }));
  }
  const fields: Record<string, string> = {};
  for (const f of def.fields) {
    const value = normalizeField(f, given[f.key]);
    if (f.required && value.trim() === '')
      throw bad(tr('Campo obbligatorio: {{label}}.', { label: tr(f.label) }));
    if (value !== '') fields[f.key] = value;
  }
  if (def.requireOneOf && !def.requireOneOf.some((k) => (fields[k] ?? '') !== '')) {
    const labels = def.requireOneOf
      .map((k) => fieldDef(input.type, k)?.label ?? k)
      .map((l) => tr(l))
      .join(', ');
    throw bad(tr('Compila almeno uno tra: {{labels}}.', { labels }));
  }
  if (input.icon !== undefined && !isIconKey(input.icon)) throw bad('Icona non valida.');
  return { type: input.type, name, ...(input.icon ? { icon: input.icon } : {}), fields };
}

export function createEntry(
  input: EntryInput,
  now: number,
  opts: { passwordChangedAt?: number } = {},
): VaultEntry {
  const n = normalizeInput(input);
  return {
    id: crypto.randomUUID(),
    ...n,
    createdAt: now,
    updatedAt: now,
    passwordChangedAt: n.fields.password ? (opts.passwordChangedAt ?? now) : undefined,
  };
}

/** Il tipo di una voce non cambia dopo la creazione. */
export function updatedEntry(old: VaultEntry, input: EntryInput, now: number): VaultEntry {
  if (input?.type !== old.type) throw bad('Il tipo di una voce esistente non si può cambiare.');
  const n = normalizeInput(input);
  const passwordChanged = (n.fields.password ?? '') !== (old.fields.password ?? '');
  return {
    ...old,
    name: n.name,
    icon: n.icon,
    fields: n.fields,
    updatedAt: now,
    passwordChangedAt: !n.fields.password
      ? undefined
      : passwordChanged
        ? now
        : old.passwordChangedAt,
  };
}

// ---------------------------------------------------------------------------------------------
// Cestino
// ---------------------------------------------------------------------------------------------

export const isTrashed = (e: Pick<VaultEntry, 'deletedAt'>): boolean => e.deletedAt !== undefined;

/** Rimuove definitivamente le voci nel cestino da più di TRASH_DAYS giorni. */
export function purgeExpiredTrash(entries: VaultEntry[], now: number): VaultEntry[] {
  return entries.filter((e) => e.deletedAt === undefined || now - e.deletedAt < TRASH_MS);
}

// ---------------------------------------------------------------------------------------------
// Unione con un backup
// ---------------------------------------------------------------------------------------------

/** Ultima modifica di una voce, includendo lo spostamento nel cestino. */
const lastChange = (e: VaultEntry): number => Math.max(e.updatedAt, e.deletedAt ?? 0);

export interface MergeResult {
  entries: VaultEntry[];
  added: number;
  updated: number;
  unchanged: number;
}

/**
 * Unisce un backup al vault attuale per id: le voci mancanti si aggiungono, quelle presenti si sostituiscono solo
 * se la copia del backup è più recente. Non elimina mai nulla di ciò che c'è già.
 */
export function mergeBackup(current: VaultEntry[], backup: VaultEntry[]): MergeResult {
  const byId = new Map(current.map((e) => [e.id, e]));
  let added = 0;
  let updated = 0;
  let unchanged = 0;
  for (const b of backup) {
    const c = byId.get(b.id);
    if (!c) {
      byId.set(b.id, b);
      added++;
    } else if (lastChange(b) > lastChange(c)) {
      byId.set(b.id, b);
      updated++;
    } else unchanged++;
  }
  return { entries: [...byId.values()], added, updated, unchanged };
}

// ---------------------------------------------------------------------------------------------
// Presentazione e ricerca (nulla di sensibile esce da qui)
// ---------------------------------------------------------------------------------------------

/** Prima riga non vuota tra i campi NON sensibili del sottotitolo (mai segreti nella lista). */
export function entrySubtitle(e: Pick<VaultEntry, 'type' | 'fields'>): string {
  for (const key of typeDef(e.type).subtitleFields) {
    const v = e.fields[key];
    if (v) return v;
  }
  return '';
}

/** Testo su cui agisce la ricerca: solo campi marcati `searchable` (mai sensibili). */
export function entrySearchText(e: Pick<VaultEntry, 'type' | 'fields'>): string {
  return typeDef(e.type)
    .fields.filter((f) => f.searchable && !f.secret)
    .map((f) => e.fields[f.key] ?? '')
    .filter(Boolean)
    .join(' ');
}

/** Testo dei soli campi username e URL/servizio (ricercabili, mai sensibili): per la ricerca "per campo". */
export function entrySearchParts(e: Pick<VaultEntry, 'type' | 'fields'>): {
  searchUsername: string;
  searchUrl: string;
} {
  const fields = typeDef(e.type).fields.filter((f) => f.searchable && !f.secret);
  const join = (keys: (f: (typeof fields)[number]) => boolean): string =>
    fields
      .filter(keys)
      .map((f) => e.fields[f.key] ?? '')
      .filter(Boolean)
      .join(' ');
  return {
    searchUsername: join((f) => f.key === 'username'),
    searchUrl: join((f) => f.kind === 'url'),
  };
}

/** Data di scadenza (AAAA-MM-GG) se il tipo ne ha una e la voce la riporta. */
export function entryExpiry(e: Pick<VaultEntry, 'type' | 'fields'>): string | undefined {
  const key = typeDef(e.type).expiryField;
  return key ? e.fields[key] || undefined : undefined;
}

/** Minuscolo, senza accenti: "Società" e "societa" combaciano. */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

interface Sortable {
  name: string;
  subtitle?: string;
}

/** Ordinamento alfabetico per nome (italiano, senza distinguere maiuscole né accenti), poi per sottotitolo. */
export function compareEntries(a: Sortable, b: Sortable): number {
  return (
    a.name.localeCompare(b.name, 'it', { sensitivity: 'base' }) ||
    (a.subtitle ?? '').localeCompare(b.subtitle ?? '', 'it', { sensitivity: 'base' })
  );
}

/** In quali campi cerca il filtro live. */
export type SearchScope = 'all' | 'name' | 'username' | 'url';

/**
 * Filtro live: tutte le parole digitate devono comparire nel testo scelto.
 * `all` = nome + tutti i campi ricercabili; gli altri limitano la ricerca a un solo campo.
 */
export function searchEntries<
  T extends Sortable & { searchText: string; searchUsername?: string; searchUrl?: string },
>(entries: T[], query: string, scope: SearchScope = 'all'): T[] {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  const sorted = [...entries].sort(compareEntries);
  if (terms.length === 0) return sorted;
  return sorted.filter((e) => {
    const text =
      scope === 'name'
        ? e.name
        : scope === 'username'
          ? (e.searchUsername ?? '')
          : scope === 'url'
            ? (e.searchUrl ?? '')
            : `${e.name} ${e.searchText}`;
    const hay = fold(text);
    return terms.every((t) => hay.includes(t));
  });
}
