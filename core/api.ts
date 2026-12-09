/**
 * Contratto tra interfaccia (renderer) e logica (main): solo tipi, nessun codice.
 * Il renderer non riceve MAI chiavi né l'intero vault: solo riassunti delle voci, e la password
 * di una singola voce solo su richiesta esplicita (`getEntry`).
 */
import type { Settings } from './settings';
import type { EntryInput } from './vault/model';

export type { EntryInput, Settings };

export type ApiResult<T> = { ok: true; data: T } | { ok: false; code: string; message: string };

export interface EntrySummary {
  id: string;
  name: string;
  url: string;
  username: string;
  updatedAt: number;
}

export interface EntryFull extends EntrySummary {
  password: string;
  notes: string;
  createdAt: number;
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
  getEntry(id: string): Promise<ApiResult<EntryFull>>;
  addEntry(input: EntryInput): Promise<ApiResult<EntryFull>>;
  updateEntry(id: string, input: EntryInput): Promise<ApiResult<EntryFull>>;
  deleteEntry(id: string): Promise<ApiResult<null>>;
  /** Copia nome utente o password negli appunti (dal main) e li cancella dopo un po'. */
  copyField(
    id: string,
    field: 'username' | 'password',
  ): Promise<ApiResult<{ clearsInSeconds: number }>>;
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
