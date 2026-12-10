/**
 * Contratto tra interfaccia (renderer) e logica (main): solo tipi, nessun codice.
 * Il renderer non riceve MAI chiavi né l'intero vault: la lista contiene solo dati non sensibili e i
 * valori sensibili di una voce arrivano uno alla volta, su richiesta esplicita (`revealField`, modifica).
 */
import type { AuditReport } from './audit';
import type { LanguageState } from './i18n';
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
  /** Solo username e solo URL/servizio (non sensibili): per la ricerca limitata a un campo. */
  searchUsername: string;
  searchUrl: string;
  /** Icona/categoria scelta (assente = icona del tipo). */
  icon?: string;
  /** Il tipo ha un campo URL e la voce non lo ha compilato. */
  missingUrl: boolean;
  /** Scadenza AAAA-MM-GG, se il tipo la prevede e la voce la riporta. */
  expiresAt?: string;
  updatedAt: number;
}

/** Voce nel cestino: solo nome e tipo, nessun valore. */
export interface TrashSummary {
  id: string;
  type: EntryType;
  name: string;
  icon?: string;
  deletedAt: number;
  /** Quando verrà eliminata definitivamente (ms). */
  purgeAt: number;
}

/** Esito della registrazione della scorciatoia globale di blocco. */
export interface ShortcutStatus {
  shortcut: string;
  /** false = non attiva (disattivata dall'utente o non registrabile: vedi `message`). */
  registered: boolean;
  /** Spiegazione in italiano se non è attiva per un problema (es. già usata da un'altra app). */
  message?: string;
}

/** Contenuto di un backup decifrato, senza valori sensibili. */
export interface RestorePreview {
  fileName: string;
  createdAt: number;
  /** Voci attive e nel cestino contenute nel backup. */
  entries: number;
  trashed: number;
  /** Con "Unisci": voci che mancano nel vault attuale, voci più recenti nel backup, già aggiornate. */
  added: number;
  updated: number;
  unchanged: number;
}

/** Anteprima di un'importazione CSV: nessun valore sensibile, solo conteggi e motivi di scarto. */
export interface ImportPreview {
  fileName: string;
  total: number;
  toImport: number;
  duplicates: number;
  rejected: { line: number; reason: string }[];
  /** Righe da correggere nel file di origine (scartate + duplicati): se > 0 c'è un report da scaricare. */
  reportRows: number;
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
  icon?: string;
  fields: FieldView[];
  createdAt: number;
  updatedAt: number;
}

/** Voce con tutti i valori, solo per il modulo di modifica. */
export interface EntryFull {
  id: string;
  type: EntryType;
  name: string;
  icon?: string;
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
  /** Lingua scelta e lingua effettiva: disponibile anche a vault bloccato. */
  getLanguage(): Promise<ApiResult<LanguageState>>;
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
  /** Sposta nel cestino (recuperabile per 30 giorni). */
  deleteEntry(id: string): Promise<ApiResult<null>>;
  listTrash(): Promise<ApiResult<TrashSummary[]>>;
  restoreEntry(id: string): Promise<ApiResult<null>>;
  purgeEntry(id: string): Promise<ApiResult<null>>;
  emptyTrash(): Promise<ApiResult<{ removed: number }>>;
  /** Apre il selettore file (nel main), legge il CSV e restituisce un'anteprima; null se annullato. */
  importCsvPick(): Promise<ApiResult<ImportPreview | null>>;
  importCsvConfirm(
    type?: 'login' | 'credenziali_multiple',
  ): Promise<ApiResult<{ imported: number }>>;
  /** Imposta l'URL su voci che non ce l'hanno (non sovrascrive mai un URL esistente). */
  applyUrls(items: { id: string; url: string }[]): Promise<ApiResult<{ applied: number }>>;
  /** Converte un "Accesso a un sito" in "Credenziali multiple" (stessi dati, più campi disponibili). */
  convertToMultiple(id: string): Promise<ApiResult<EntryView>>;
  importCsvCancel(): Promise<ApiResult<null>>;
  /** Salva (scelta del file nel main) il report delle righe scartate dell'ultima importazione; false se annullato. */
  saveImportReport(): Promise<ApiResult<boolean>>;
  /** Salva il modello CSV dove sceglie l'utente; false se annullato. */
  saveCsvTemplate(): Promise<ApiResult<boolean>>;
  /** Chiede la master password e salva (file scelto nel main) tutte le voci attive in CSV IN CHIARO. */
  changeMasterPassword(oldPassword: string, newPassword: string): Promise<ApiResult<null>>;
  exportPlainCsv(password: string): Promise<ApiResult<{ saved: boolean; count: number }>>;
  /** Selettore di cartella per la cartella predefinita dei backup; null se annullato. */
  pickBackupFolder(): Promise<ApiResult<string | null>>;
  /** Apre il modello Excel (.xlsx) con il programma predefinito (file temporaneo, cancellato alla chiusura). */
  openCsvTemplate(): Promise<ApiResult<{ opened: boolean; path: string; message?: string }>>;
  /** Chiede dove salvare (qualsiasi cartella, anche di rete) e scrive il backup cifrato con la master password. */
  exportBackup(
    password: string,
  ): Promise<ApiResult<{ saved: boolean; location?: string; entries: number }>>;
  /** Sceglie un file .vpbackup (selettore nel main); null se annullato. */
  restorePick(): Promise<ApiResult<{ fileName: string } | null>>;
  /** Decifra il backup scelto con la sua password: nessuna modifica al vault attuale. */
  restorePreview(password: string): Promise<ApiResult<RestorePreview>>;
  restoreConfirm(
    mode: 'merge' | 'replace',
  ): Promise<ApiResult<{ added: number; updated: number; total: number }>>;
  restoreCancel(): Promise<ApiResult<null>>;
  getShortcutStatus(): Promise<ApiResult<ShortcutStatus>>;
  /** Controlla password duplicate, deboli e vecchie. Il risultato non contiene mai password. */
  runAudit(): Promise<ApiResult<AuditReport>>;
  /** Apre nel browser predefinito la ricerca web del nome (solo il nome esce dall'app). */
  searchWeb(text: string): Promise<ApiResult<null>>;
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
