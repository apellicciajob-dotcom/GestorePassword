/**
 * Modello dati del vault e operazioni pure su di esso (nessun I/O, nessuna dipendenza di piattaforma).
 * Il contenuto serializzato qui è ciò che viene cifrato dal formato in core/crypto/vault.ts.
 */
import { VaultError } from '../crypto/errors';

export interface VaultEntry {
  id: string;
  name: string; // nome del sito
  url: string; // opzionale ('' se assente)
  username: string;
  password: string;
  notes: string; // opzionale ('' se assente)
  createdAt: number; // ms since epoch
  updatedAt: number;
}

export interface VaultData {
  version: 1;
  entries: VaultEntry[];
}

export interface EntryInput {
  name: string;
  url?: string;
  username: string;
  password: string;
  notes?: string;
}

export const LIMITS = {
  name: 200,
  url: 2000,
  username: 500,
  password: 1000,
  notes: 10000,
} as const;

export function emptyVaultData(): VaultData {
  return { version: 1, entries: [] };
}

export function encodeVaultData(data: VaultData): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(data));
}

/** Decodifica e valida il contenuto decifrato. Un contenuto malformato è considerato corruzione. */
export function decodeVaultData(bytes: Uint8Array): VaultData {
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new VaultError('CORRUPT', 'contenuto del vault non valido');
  }
  const d = raw as Partial<VaultData> | null;
  if (!d || d.version !== 1 || !Array.isArray(d.entries)) {
    throw new VaultError('CORRUPT', 'struttura del vault non valida');
  }
  const str = (v: unknown) => typeof v === 'string';
  for (const e of d.entries as Partial<VaultEntry>[]) {
    const ok =
      e &&
      str(e.id) &&
      str(e.name) &&
      str(e.url) &&
      str(e.username) &&
      str(e.password) &&
      str(e.notes) &&
      typeof e.createdAt === 'number' &&
      typeof e.updatedAt === 'number';
    if (!ok) throw new VaultError('CORRUPT', 'voce del vault non valida');
  }
  return d as VaultData;
}

/** Normalizza e valida l'input dell'utente (lancia INVALID_INPUT con messaggio in italiano). */
export function normalizeInput(input: EntryInput): Required<EntryInput> {
  const bad = (m: string) => new VaultError('INVALID_INPUT', m);
  const need = (v: unknown, label: string, max: number, required: boolean): string => {
    if (v === undefined || v === null) v = '';
    if (typeof v !== 'string') throw bad(`${label} non valido.`);
    if (v.length > max) throw bad(`${label} è troppo lungo (massimo ${max} caratteri).`);
    if (required && v.trim() === '') throw bad(`${label} è obbligatorio.`);
    return v;
  };
  return {
    name: need(input?.name, 'Il nome del sito', LIMITS.name, true).trim(),
    url: need(input?.url, "L'URL", LIMITS.url, false).trim(),
    username: need(input?.username, "L'username", LIMITS.username, false),
    password: need(input?.password, 'La password', LIMITS.password, true),
    notes: need(input?.notes, 'Le note', LIMITS.notes, false),
  };
}

export function createEntry(input: EntryInput, now: number): VaultEntry {
  return { id: crypto.randomUUID(), ...normalizeInput(input), createdAt: now, updatedAt: now };
}

export function updatedEntry(old: VaultEntry, input: EntryInput, now: number): VaultEntry {
  return { ...old, ...normalizeInput(input), updatedAt: now };
}

/** Minuscolo, senza accenti: "Società" e "societa" combaciano. */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Ordinamento alfabetico per nome sito (sensibile alla lingua italiana, senza distinguere maiuscole). */
export function compareEntries(
  a: Pick<VaultEntry, 'name' | 'username'>,
  b: Pick<VaultEntry, 'name' | 'username'>,
): number {
  return (
    a.name.localeCompare(b.name, 'it', { sensitivity: 'base' }) ||
    a.username.localeCompare(b.username, 'it', { sensitivity: 'base' })
  );
}

/** Filtro live: tutte le parole digitate devono comparire nel nome sito o nell'username. */
export function searchEntries<T extends Pick<VaultEntry, 'name' | 'username'>>(
  entries: T[],
  query: string,
): T[] {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  const sorted = [...entries].sort(compareEntries);
  if (terms.length === 0) return sorted;
  return sorted.filter((e) => {
    const hay = fold(`${e.name} ${e.username}`);
    return terms.every((t) => hay.includes(t));
  });
}
