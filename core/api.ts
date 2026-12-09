/**
 * Contratto tra interfaccia (renderer) e logica (main): solo tipi, nessun codice.
 * Il renderer non riceve MAI chiavi né l'intero vault: la lista contiene solo dati non sensibili e i
 * valori sensibili di una voce arrivano uno alla volta, su richiesta esplicita (`revealField`, modifica).
 */
import type { Settings } from './settings';
import type { EntryInput } from './vault/model';
import type { EntryType } from './vault/types';

export type { EntryInput, EntryType, Settings };

export type ApiResult<T> = { ok: true; data: T } | { ok: false; code: string; message: string };

/** Riga della lista: nessun dato sensibile (solo nome, sottotitolo e testo di ricerca non sensibili). */
export interface EntrySummary {
  id: string;
  type: EntryType;
  name: string;
  subtitle: string;
  /** Testo dei soli campi ricercabili (mai sensibili): serve al filtro live nell'interfaccia. */
  searchText: string;
  /** Scadenza AAAA-MM-GG, se il tipo la prevede e la voce la riporta. */
  expiresAt?: string;
  updatedAt: number;
}

/** Un campo compilato così come appare nel dettaglio: i sensibili arrivano già mascherati. */
export interface FieldView {
  key: string;
  secret: boolean;
  display: string;
}

/** Dettaglio di una voce SENZA valori sensibili: per vederli serve `revealField` (o la modifica). */
export interface EntryView {
  id: string;
  type: EntryType;
  name: string;
  fields: FieldView[];
  createdAt: number;
  updatedAt: number;
}

/** Voce con tutti i valori, solo per il modulo di modifica. */
export interface EntryFull {
  id: string;
  type: EntryType;
  name: string;
  fields: Record<string, string>;
  createdAt: number;
  updatedAt: number;
}

export type VaultPhase = 'setup' | 'locked' | 'unlocked';

export interface VaultStatus {
  phase: VaultPhase;
  /** Stato del secondo fattore: la UI mostra un avviso se `active` è false. */
  secondFactor: { active: boolean; message: string };
}

export interface VaultApi {
  getAppInfo(): Promise<{ version: string; platform: string }>;
  getStatus(): Promise<ApiResult<VaultStatus>>;
  /** Crea il vault in memoria e restituisce la recovery key: nulla è scritto su disco finché non si conferma. */
  beginSetup(password: string): Promise<ApiResult<{ recoveryKey: string }>>;
  /** Da chiamare dopo che l'utente ha salvato la recovery key: scrive il vault e lo sblocca. */
  confirmSetup(): Promise<ApiResult<VaultStatus>>;
  cancelSetup(): Promise<ApiResult<null>>;
  unlock(password: string): Promise<ApiResult<VaultStatus>>;
  unlockWithRecovery(password: string, recoveryKey: string): Promise<ApiResult<VaultStatus>>;
  lock(): Promise<ApiResult<VaultStatus>>;
  listEntries(): Promise<ApiResult<EntrySummary[]>>;
  getEntry(id: string): Promise<ApiResult<EntryView>>;
  /** Un singolo valore (anche sensibile), su richiesta esplicita dell'utente ("Mostra"). */
  revealField(id: string, key: string): Promise<ApiResult<string>>;
  /** Tutti i valori, per precompilare il modulo di modifica. */
  getEntryForEdit(id: string): Promise<ApiResult<EntryFull>>;
  addEntry(input: EntryInput): Promise<ApiResult<EntryView>>;
  updateEntry(id: string, input: EntryInput): Promise<ApiResult<EntryView>>;
  deleteEntry(id: string): Promise<ApiResult<null>>;
  /** Copia un campo negli appunti (dal main) e li cancella dopo un po'. */
  copyField(id: string, key: string): Promise<ApiResult<{ clearsInSeconds: number }>>;
  /** Copia un testo (es. password generata) negli appunti dal main, con svuotamento automatico. */
  copyText(text: string): Promise<ApiResult<{ clearsInSeconds: number }>>;
  getSettings(): Promise<ApiResult<Settings>>;
  /** Modifica le impostazioni (solo a vault sbloccato) e le applica subito. */
  setSettings(patch: Partial<Settings>): Promise<ApiResult<Settings>>;
  /** Segnala attività dell'utente (mouse/tastiera): azzera il timer di inattività. Nessuna risposta. */
  reportActivity(): void;
  /** Notifica di blocco avviato dal main (es. blocco automatico). Restituisce la funzione per annullare. */
  onLocked(callback: () => void): () => void;
}
