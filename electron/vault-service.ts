/**
 * Servizio del vault (processo main). Orchestra core + adapter di piattaforma e tiene in memoria
 * le chiavi e il contenuto decifrato. NON importa Electron: clipboard e storage sono iniettati,
 * così è testabile senza avviare l'app.
 */
import {
  DEFAULT_SETTINGS,
  TRASH_MS,
  BACKUP_EXTENSION,
  createEntry,
  mergeBackup,
  openBackup,
  sealBackup,
  type RestorePreview,
  type ShortcutStatus,
  type AuditReport,
  auditEntries,
  fold,
  isTrashed,
  normalizeInput,
  purgeExpiredTrash,
  readPasswordCsv,
  buildImportReport,
  buildPlainCsv,
  DUPLICATE_REASON,
  type ImportReportItem,
  type CsvRecord,
  type ImportPreview,
  type TrashSummary,
  entryExpiry,
  entrySearchText,
  entrySearchParts,
  entrySubtitle,
  fieldDef,
  maskValue,
  typeDef,
  createVault,
  decodeVaultData,
  emptyVaultData,
  encodeVaultData,
  estimateStrength,
  lockVault,
  mergeSettings,
  resolveLanguage,
  tr,
  setLanguage,
  newDeviceChallenge,
  safeSettings,
  sealVault,
  changePassword,
  unlockWithDevice,
  unlockWithRecoveryKey,
  updatedEntry,
  verifyPassword,
  VaultError,
  type EntryFull,
  type EntryInput,
  type EntrySummary,
  type EntryView,
  type VaultEntry,
  type PasswordVerified,
  type SecondFactorProvider,
  type LanguageState,
  type Settings,
  type UnlockedVault,
  type VaultData,
  type VaultStatus,
  type VaultStorage,
} from '../core';
import { AppError } from './errors';

export interface ClipboardPort {
  writeText(text: string): void;
  /** Può essere asincrono (Electron recente): il servizio gestisce entrambi i casi. */
  readText(): string | Promise<string>;
}

/** Persistenza delle impostazioni non sensibili (su desktop: config.json). */
export interface SettingsStore {
  load(): Promise<unknown>;
  save(settings: Settings): Promise<void>;
}

/** Registrazione di una scorciatoia globale del sistema (implementata in main con Electron). */
export interface ShortcutPort {
  register(accelerator: string, handler: () => void): { ok: boolean; message?: string };
  unregister(): void;
}

export interface VaultServiceOptions {
  shortcut?: ShortcutPort;
  /** La scorciatoia è stata premuta: l'app porta la finestra in primo piano (anche se minimizzata). */
  onShortcut?: () => void;
  storage: VaultStorage;
  /** Se assente, le impostazioni restano ai valori predefiniti e non vengono salvate. */
  settings?: SettingsStore;
  secondFactor: SecondFactorProvider;
  clipboard: ClipboardPort;
  /** Chiamato quando il vault si blocca da solo (inattività, blocco schermo, sospensione). */
  onLocked?: () => void;
  /** Secondi prima di cancellare gli appunti dopo una copia. */
  clipboardClearSeconds?: number;
  /** Solo per i test: abbassa il costo di scrypt (comunque >= 2^15). */
  kdfN?: number;
  now?: () => number;
  /** Lingua di Windows (es. "it-IT"): serve per la lingua "automatica". Predefinito: italiano. */
  locale?: string;
}

const MIN_PASSWORD_LENGTH = 12;
const MIN_PASSWORD_BITS = 60;
const FREE_ATTEMPTS = 3; // tentativi senza attesa; poi attesa crescente

export class VaultService {
  private vault: UnlockedVault | null = null;
  private data: VaultData | null = null;
  /** Importazione CSV in attesa di conferma (solo in memoria, azzerata al blocco). */
  /** Backup scelto e (dopo la password) decifrato, in attesa di conferma: solo in memoria. */
  private stagedBackup: { fileName: string; bytes: Uint8Array } | null = null;
  private pendingRestore: { fileName: string; createdAt: number; data: VaultData } | null = null;
  private shortcutStatus: ShortcutStatus = { shortcut: '', registered: false };
  private pendingImport: { records: CsvRecord[]; fileName: string } | null = null;
  /** Righe scartate dell'ultima importazione (solo dati non sensibili), per il report. Si azzera alla chiusura/blocco. */
  private lastReport: { fileName: string; items: ImportReportItem[] } | null = null;
  private pending: { vault: UnlockedVault; fileBytes: Uint8Array; data: VaultData } | null = null;
  private failures = 0;
  private blockedUntil = 0;
  private clipboardTimer: ReturnType<typeof setTimeout> | null = null;
  private lastCopied: string | null = null;
  private settings: Settings = DEFAULT_SETTINGS;
  private lockTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly o: VaultServiceOptions) {}

  private now = () => (this.o.now ?? Date.now)();

  // ---------- stato ----------

  async getStatus(): Promise<VaultStatus> {
    const st = await this.o.secondFactor.getStatus();
    const secondFactor = st.available
      ? { active: true, message: tr('Secondo fattore attivo') }
      : { active: false, message: tr('Secondo fattore non attivo - Sicurezza ridotta') };
    const phase = this.vault ? 'unlocked' : (await this.o.storage.read()) ? 'locked' : 'setup';
    return { phase, secondFactor };
  }

  // ---------- primo avvio ----------

  /** Crea il vault in memoria. Nulla è scritto su disco finché non si chiama `confirmSetup`. */
  async beginSetup(password: string): Promise<{ recoveryKey: string }> {
    if (this.vault) throw new AppError('WRONG_STATE', 'Il vault è già sbloccato.');
    if (await this.o.storage.read()) throw new AppError('WRONG_STATE', 'Esiste già un vault.');
    this.checkMasterPassword(password);

    // Con il secondo fattore disponibile lo si usa; altrimenti modalità degradata dichiarata dalla UI.
    const st = await this.o.secondFactor.getStatus();
    let deviceSecret: Uint8Array | null = null;
    let deviceChallenge: Uint8Array | undefined;
    if (st.available) {
      deviceChallenge = newDeviceChallenge();
      await this.o.secondFactor.enroll();
      deviceSecret = await this.o.secondFactor.deriveSecret(
        deviceChallenge,
        tr('Configura ApexCore Password Manager'),
      );
    }
    const data = emptyVaultData();
    const created = await createVault({
      password,
      deviceSecret,
      deviceChallenge,
      plaintext: encodeVaultData(data),
      kdfN: this.o.kdfN,
    });
    this.pending = { vault: created.vault, fileBytes: created.fileBytes, data };
    return { recoveryKey: created.recoveryKey };
  }

  /** L'utente ha salvato la recovery key: ora il vault viene scritto su disco e sbloccato. */
  async confirmSetup(): Promise<void> {
    if (!this.pending) throw new AppError('WRONG_STATE', 'Nessuna configurazione in corso.');
    await this.o.storage.write(this.pending.fileBytes);
    this.vault = this.pending.vault;
    this.data = this.pending.data;
    this.pending = null;
    await this.startSession();
  }

  cancelSetup(): void {
    if (this.pending) lockVault(this.pending.vault);
    this.pending = null;
  }

  private checkMasterPassword(password: string): void {
    if (typeof password !== 'string' || [...password].length < MIN_PASSWORD_LENGTH) {
      throw new AppError(
        'WEAK_PASSWORD',
        tr('La master password deve avere almeno {{n}} caratteri.', { n: MIN_PASSWORD_LENGTH }),
      );
    }
    if (estimateStrength(password).bits < MIN_PASSWORD_BITS) {
      throw new AppError(
        'WEAK_PASSWORD',
        'La master password è troppo prevedibile: usa una frase lunga o mescola maiuscole, numeri e simboli.',
      );
    }
  }

  // ---------- sblocco ----------

  private guardAttempts(): void {
    const wait = Math.ceil((this.blockedUntil - this.now()) / 1000);
    if (wait > 0)
      throw new AppError(
        'RATE_LIMITED',
        tr('Troppi tentativi. Riprova tra {{n}} secondi.', { n: wait }),
      );
  }

  private registerFailure(): void {
    this.failures += 1;
    if (this.failures > FREE_ATTEMPTS) {
      const seconds = Math.min(2 ** (this.failures - FREE_ATTEMPTS), 60);
      this.blockedUntil = this.now() + seconds * 1000;
    }
  }

  private async verify(password: string): Promise<PasswordVerified> {
    this.guardAttempts();
    if (this.vault) throw new AppError('WRONG_STATE', 'Il vault è già sbloccato.');
    const bytes = await this.o.storage.read();
    if (!bytes) throw new AppError('WRONG_STATE', 'Nessun vault da sbloccare.');
    try {
      return await verifyPassword(bytes, String(password));
    } catch (e) {
      if (e instanceof VaultError && e.code === 'BAD_PASSWORD') this.registerFailure();
      throw e;
    }
  }

  private async finishUnlock(vault: UnlockedVault): Promise<void> {
    try {
      const { data, migrated } = decodeVaultData(vault.plaintext);
      if (migrated) {
        // Prima di scrivere il nuovo formato conserviamo il file com'era (una sola volta).
        await this.o.storage.snapshot?.('v1');
        await this.o.storage.write(await sealVault(vault, encodeVaultData(data)));
      }
      // Le voci nel cestino da più di 30 giorni vengono eliminate definitivamente.
      const kept = purgeExpiredTrash(data.entries, this.now());
      if (kept.length !== data.entries.length) {
        data.entries = kept;
        await this.o.storage.write(await sealVault(vault, encodeVaultData(data)));
      }
      this.data = data;
    } catch (e) {
      lockVault(vault);
      throw e;
    }
    this.vault = vault;
    this.failures = 0;
    this.blockedUntil = 0;
    await this.startSession();
  }

  /** Inizio sessione: carica le impostazioni e avvia il timer di inattività. */
  private async startSession(): Promise<void> {
    try {
      this.settings = safeSettings(await this.o.settings?.load());
    } catch {
      this.settings = DEFAULT_SETTINGS; // impostazioni illeggibili: valori predefiniti
    }
    this.applyLanguage();
    this.armLockTimer();
    this.applyShortcut(this.settings.lockShortcut);
  }

  /** Imposta la lingua dei messaggi del processo principale in base alle impostazioni. */
  private applyLanguage(): void {
    setLanguage(resolveLanguage(this.settings.language, this.o.locale ?? 'it'));
  }

  /**
   * Lingua scelta e lingua effettiva. Si legge anche da bloccato (la lingua non è un dato sensibile), così le
   * schermate di primo avvio e di sblocco sono già nella lingua giusta.
   */
  async getLanguage(): Promise<LanguageState> {
    try {
      this.settings = {
        ...this.settings,
        language: safeSettings(await this.o.settings?.load()).language,
      };
    } catch {
      // impostazioni illeggibili: resta quella in uso
    }
    this.applyLanguage();
    return {
      setting: this.settings.language,
      language: resolveLanguage(this.settings.language, this.o.locale ?? 'it'),
    };
  }

  /** Sblocco: master password, poi (se il vault lo richiede) il secondo fattore del dispositivo. */
  async unlock(password: string): Promise<void> {
    const v1 = await this.verify(password);
    try {
      if (v1.needsDeviceFactor) {
        const st = await this.o.secondFactor.getStatus();
        if (!st.available || !v1.deviceChallenge) {
          throw new AppError(
            'SECOND_FACTOR_UNAVAILABLE',
            'Questo vault richiede il secondo fattore, non disponibile su questo PC. Usa la recovery key.',
          );
        }
        const secret = await this.o.secondFactor.deriveSecret(
          v1.deviceChallenge,
          tr('Sblocca ApexCore Password Manager'),
        );
        await this.finishUnlock(await unlockWithDevice(v1, secret));
      } else {
        await this.finishUnlock(await unlockWithDevice(v1, null));
      }
    } catch (e) {
      lockVault(v1);
      throw e;
    }
  }

  /** Sblocco con recovery key (al posto del secondo fattore); la master password serve comunque. */
  async unlockWithRecovery(password: string, recoveryKey: string): Promise<void> {
    const v1 = await this.verify(password);
    try {
      await this.finishUnlock(await unlockWithRecoveryKey(v1, String(recoveryKey)));
    } catch (e) {
      lockVault(v1);
      if (e instanceof VaultError && e.code === 'BAD_SECOND_FACTOR') this.registerFailure();
      throw e;
    }
  }

  /** Blocco: azzera le chiavi, dimentica il contenuto, ferma il timer e svuota gli appunti. */
  lock(): void {
    if (this.lockTimer) clearTimeout(this.lockTimer);
    this.lockTimer = null;
    if (this.vault) lockVault(this.vault);
    this.vault = null;
    this.data = null;
    this.pendingImport = null;
    this.lastReport = null;
    this.stagedBackup = null;
    this.pendingRestore = null;
    this.clearClipboardNow();
  }

  /** Blocco per iniziativa del sistema (inattività, blocco schermo, sospensione): avvisa anche l'interfaccia. */
  lockAutomatically(): void {
    if (!this.vault) return;
    this.lock();
    this.o.onLocked?.();
  }

  // ---------- inattività e impostazioni ----------

  private armLockTimer(): void {
    if (this.lockTimer) clearTimeout(this.lockTimer);
    this.lockTimer = null;
    if (!this.vault) return;
    if (this.settings.autoLockSeconds === 0) return; // "Mai": solo blocco manuale (o blocco di Windows)
    this.lockTimer = setTimeout(
      () => this.lockAutomatically(),
      this.settings.autoLockSeconds * 1000,
    );
    this.lockTimer.unref?.();
  }

  /** L'utente è attivo: riparte il conto alla rovescia. Ignorato se il vault è bloccato. */
  activity(): void {
    if (this.vault) this.armLockTimer();
  }

  /**
   * La finestra è stata minimizzata. Con l'opzione attiva blocca subito; altrimenti non fa nulla e il timer di
   * inattività continua a scorrere (vive qui, nel processo principale: minimizzare non lo ferma).
   */
  windowMinimized(): void {
    if (this.vault && this.settings.lockOnMinimize) this.lockAutomatically();
  }

  getSettings(): Settings {
    this.requireUnlocked();
    return { ...this.settings };
  }

  /** Cambia le impostazioni (solo a vault sbloccato: da bloccato non si può indebolire il blocco). */
  async updateSettings(patch: Partial<Settings>): Promise<Settings> {
    this.requireUnlocked();
    const next = mergeSettings(this.settings, patch);
    const changedShortcut = next.lockShortcut !== this.settings.lockShortcut;
    if (changedShortcut) {
      // Se la nuova scorciatoia non si può registrare l'impostazione NON viene salvata e si resta con la vecchia.
      const st = this.applyShortcut(next.lockShortcut);
      if (!st.registered && next.lockShortcut !== '') {
        this.applyShortcut(this.settings.lockShortcut);
        throw new AppError(
          'SHORTCUT_UNAVAILABLE',
          st.message ?? tr('Scorciatoia non disponibile.'),
        );
      }
    }
    try {
      await this.o.settings?.save(next);
    } catch (e) {
      if (changedShortcut) this.applyShortcut(this.settings.lockShortcut);
      throw e;
    }
    this.settings = next;
    this.applyLanguage();
    this.armLockTimer();
    return { ...next };
  }

  /** Registra (o toglie) la scorciatoia di blocco e ricorda l'esito, così l'interfaccia può dirlo all'utente. */
  private applyShortcut(accelerator: string): ShortcutStatus {
    // Già registrata (il blocco non la toglie): niente da fare, così non c'è mai un istante senza scorciatoia.
    if (
      accelerator !== '' &&
      this.shortcutStatus.registered &&
      this.shortcutStatus.shortcut === accelerator
    ) {
      return this.shortcutStatus;
    }
    this.o.shortcut?.unregister();
    if (!this.o.shortcut || accelerator === '') {
      return (this.shortcutStatus = { shortcut: accelerator, registered: false });
    }
    const r = this.o.shortcut.register(accelerator, () => {
      this.lockAutomatically(); // se è già bloccato non fa nulla
      this.o.onShortcut?.(); // e comunque porta la finestra in primo piano
    });
    return (this.shortcutStatus = r.ok
      ? { shortcut: accelerator, registered: true }
      : {
          shortcut: accelerator,
          registered: false,
          message:
            r.message ??
            tr(
              "La scorciatoia {{key}} è già usata da un'altra applicazione (o non è registrabile). Scegline un'altra nelle Impostazioni.",
              { key: accelerator },
            ),
        });
  }

  /**
   * All'avvio dell'app, prima dello sblocco: registra la scorciatoia salvata, così resta attiva anche a vault
   * bloccato (in quel caso porta solo in primo piano la schermata di sblocco: non può sbloccare nulla).
   */
  async preloadShortcut(): Promise<void> {
    if (!this.o.shortcut) return;
    let accelerator = DEFAULT_SETTINGS.lockShortcut;
    try {
      accelerator = safeSettings(await this.o.settings?.load()).lockShortcut;
    } catch {
      /* impostazioni illeggibili: scorciatoia predefinita */
    }
    this.applyShortcut(accelerator);
  }

  getShortcutStatus(): ShortcutStatus {
    this.requireUnlocked();
    return { ...this.shortcutStatus };
  }

  /** Audit delle password (duplicate, deboli, vecchie): nessun valore sensibile nel risultato. */
  runAudit(): AuditReport {
    const { data } = this.requireUnlocked();
    return auditEntries(data.entries, this.now());
  }

  // ---------- voci ----------

  private requireUnlocked(): { vault: UnlockedVault; data: VaultData } {
    if (!this.vault || !this.data) throw new AppError('LOCKED', 'Il vault è bloccato.');
    return { vault: this.vault, data: this.data };
  }

  /** Cifra e scrive su disco; lo stato in memoria cambia solo se la scrittura riesce. */
  private async commit(next: VaultData): Promise<void> {
    const { vault } = this.requireUnlocked();
    const bytes = await sealVault(vault, encodeVaultData(next));
    await this.o.storage.write(bytes);
    // Se nel frattempo il vault si è bloccato, il contenuto non deve rientrare in memoria.
    if (this.vault === vault) this.data = next;
  }

  private find(id: string) {
    const { data } = this.requireUnlocked();
    const entry = data.entries.find((e) => e.id === id && !isTrashed(e));
    if (!entry) throw new AppError('NOT_FOUND', 'Voce non trovata.');
    return entry;
  }

  private static summary(e: VaultEntry): EntrySummary {
    return {
      id: e.id,
      type: e.type,
      name: e.name,
      icon: e.icon,
      subtitle: entrySubtitle(e),
      searchText: entrySearchText(e),
      ...entrySearchParts(e),
      missingUrl: typeDef(e.type).fields.some((f) => f.key === 'url') && !e.fields.url,
      expiresAt: entryExpiry(e),
      updatedAt: e.updatedAt,
    };
  }

  /** Dettaglio senza valori sensibili: i segreti arrivano già mascherati. */
  private static view(e: VaultEntry): EntryView {
    const fields = typeDef(e.type)
      .fields.filter((f) => (e.fields[f.key] ?? '') !== '')
      .map((f) => ({
        key: f.key,
        secret: !!f.secret,
        display: f.secret ? maskValue(f, e.fields[f.key]!) : e.fields[f.key]!,
      }));
    return {
      id: e.id,
      type: e.type,
      name: e.name,
      icon: e.icon,
      fields,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    };
  }

  /** Riassunti ordinati per nome (nessun dato sensibile). */
  listEntries(): EntrySummary[] {
    const { data } = this.requireUnlocked();
    return data.entries
      .filter((e) => !isTrashed(e))
      .map((e) => VaultService.summary(e))
      .sort(
        (a, b) =>
          a.name.localeCompare(b.name, 'it', { sensitivity: 'base' }) ||
          a.subtitle.localeCompare(b.subtitle, 'it', { sensitivity: 'base' }),
      );
  }

  getEntry(id: string): EntryView {
    return VaultService.view(this.find(id));
  }

  /** Un singolo valore su richiesta esplicita (pulsante "Mostra"). */
  revealField(id: string, key: string): string {
    const e = this.find(id);
    if (!fieldDef(e.type, key)) throw new AppError('INVALID_INPUT', 'Campo non valido.');
    return e.fields[key] ?? '';
  }

  /** Tutti i valori, per il modulo di modifica. */
  getEntryForEdit(id: string): EntryFull {
    const e = this.find(id);
    return {
      id: e.id,
      type: e.type,
      name: e.name,
      icon: e.icon,
      fields: { ...e.fields },
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    };
  }

  async addEntry(input: EntryInput): Promise<EntryView> {
    const { data } = this.requireUnlocked();
    const entry = createEntry(input, this.now());
    await this.commit({ ...data, entries: [...data.entries, entry] });
    return VaultService.view(entry);
  }

  async updateEntry(id: string, input: EntryInput): Promise<EntryView> {
    const { data } = this.requireUnlocked();
    const old = this.find(id);
    const entry = updatedEntry(old, input, this.now());
    await this.commit({ ...data, entries: data.entries.map((e) => (e.id === id ? entry : e)) });
    return VaultService.view(entry);
  }

  /** Sposta nel cestino: la voce resta recuperabile per 30 giorni. */
  async deleteEntry(id: string): Promise<void> {
    const { data } = this.requireUnlocked();
    this.find(id);
    const now = this.now();
    await this.commit({
      ...data,
      entries: data.entries.map((e) => (e.id === id ? { ...e, deletedAt: now } : e)),
    });
  }

  private trashed(id: string): VaultEntry {
    const { data } = this.requireUnlocked();
    const e = data.entries.find((x) => x.id === id && isTrashed(x));
    if (!e) throw new AppError('NOT_FOUND', 'Voce non trovata nel cestino.');
    return e;
  }

  listTrash(): TrashSummary[] {
    const { data } = this.requireUnlocked();
    return data.entries
      .filter(isTrashed)
      .map((e) => ({
        id: e.id,
        type: e.type,
        name: e.name,
        icon: e.icon,
        deletedAt: e.deletedAt!,
        purgeAt: e.deletedAt! + TRASH_MS,
      }))
      .sort((a, b) => b.deletedAt - a.deletedAt);
  }

  async restoreEntry(id: string): Promise<void> {
    const { data } = this.requireUnlocked();
    this.trashed(id);
    await this.commit({
      ...data,
      entries: data.entries.map((e) => {
        if (e.id !== id) return e;
        const restored = { ...e };
        delete restored.deletedAt;
        return restored;
      }),
    });
  }

  /** Eliminazione definitiva di una voce del cestino. */
  async purgeEntry(id: string): Promise<void> {
    const { data } = this.requireUnlocked();
    this.trashed(id);
    await this.commit({ ...data, entries: data.entries.filter((e) => e.id !== id) });
  }

  async emptyTrash(): Promise<number> {
    const { data } = this.requireUnlocked();
    const entries = data.entries.filter((e) => !isTrashed(e));
    const removed = data.entries.length - entries.length;
    if (removed > 0) await this.commit({ ...data, entries });
    return removed;
  }

  // ---------- importazione CSV ----------

  private static importKey(name: string, url: string, username: string, password: string): string {
    let host = '';
    try {
      host = new URL(url.includes('://') ? url : `https://${url}`).hostname.replace(/^www\./, '');
    } catch {
      /* URL assente o non valido: si confronta il nome */
    }
    return [host || fold(name), username.trim().toLowerCase(), password].join('\u0000');
  }

  private static csvFields(r: CsvRecord): Record<string, string> {
    const f: Record<string, string> = { password: r.password };
    if (r.url) f.url = r.url;
    if (r.username) f.username = r.username;
    if (r.note) f.note = r.note;
    return f;
  }

  /** Analizza il testo del CSV e prepara l'importazione. Nulla viene scritto finché non si conferma. */
  previewCsv(fileName: string, text: string): ImportPreview {
    const { data } = this.requireUnlocked();
    if (typeof text !== 'string' || text.length > 10_000_000) {
      throw new AppError('INVALID_INPUT', 'File troppo grande (massimo 10 MB).');
    }
    const parsed = readPasswordCsv(text);
    if (parsed.formatError) throw new AppError('INVALID_INPUT', parsed.formatError);
    const seen = new Set(
      data.entries
        .filter((e) => e.type === 'login' && !isTrashed(e))
        .map((e) =>
          VaultService.importKey(
            e.name,
            e.fields.url ?? '',
            e.fields.username ?? '',
            e.fields.password ?? '',
          ),
        ),
    );
    const rejected = [...parsed.rejected];
    const records: CsvRecord[] = [];
    const duplicateItems: ImportReportItem[] = [];
    const info = (line: number) => parsed.rejectedRows[line] ?? { name: '', url: '', username: '' };
    for (const r of parsed.records) {
      try {
        // Solo per validare (lunghezze, a capo nei campi, ecc.).
        createEntry({ type: 'login', name: r.name, fields: VaultService.csvFields(r) }, 0);
      } catch (e) {
        rejected.push({ line: r.line, reason: e instanceof Error ? e.message : 'dati non validi' });
        parsed.rejectedRows[r.line] = { name: r.name, url: r.url, username: r.username };
        continue;
      }
      const key = VaultService.importKey(r.name, r.url, r.username, r.password);
      if (seen.has(key)) {
        duplicateItems.push({
          line: r.line,
          reason: DUPLICATE_REASON,
          name: r.name,
          url: r.url,
          username: r.username,
        });
      } else {
        seen.add(key);
        records.push(r);
      }
    }
    rejected.sort((a, b) => a.line - b.line);
    const items = [
      ...rejected.map((x) => ({ line: x.line, reason: x.reason, ...info(x.line) })),
      ...duplicateItems,
    ].sort((a, b) => a.line - b.line);
    this.pendingImport = { records, fileName };
    this.lastReport = items.length > 0 ? { fileName, items } : null;
    return {
      fileName,
      total: parsed.records.length + parsed.rejected.length,
      toImport: records.length,
      duplicates: duplicateItems.length,
      rejected: rejected.map((x) => ({ line: x.line, reason: tr(x.reason) })),
      reportRows: items.length,
    };
  }

  async confirmImport(type: 'login' | 'credenziali_multiple' = 'login'): Promise<number> {
    if (type !== 'login' && type !== 'credenziali_multiple') {
      throw new AppError('INVALID_INPUT', 'Tipo di importazione non valido.');
    }
    const { data } = this.requireUnlocked();
    const pending = this.pendingImport;
    if (!pending) throw new AppError('INVALID_INPUT', 'Nessuna importazione in corso.');
    const now = this.now();
    const created = pending.records.map((r) =>
      createEntry({ type, name: r.name, fields: VaultService.csvFields(r) }, now, {
        passwordChangedAt: r.passwordChangedAt,
      }),
    );
    await this.commit({ ...data, entries: [...data.entries, ...created] });
    this.pendingImport = null;
    return created.length;
  }

  /** Imposta l'URL su voci che non ce l'hanno. Un URL già presente non viene mai sovrascritto. */
  async applyUrls(items: { id: string; url: string }[]): Promise<number> {
    const { data } = this.requireUnlocked();
    if (!Array.isArray(items) || items.length > 5000)
      throw new AppError('INVALID_INPUT', 'Elenco non valido.');
    const wanted = new Map<string, string>();
    for (const it of items) {
      if (
        !it ||
        typeof it.id !== 'string' ||
        typeof it.url !== 'string' ||
        !/^https?:\/\/\S+$/i.test(it.url.trim())
      ) {
        throw new AppError('INVALID_INPUT', 'URL non valido.');
      }
      wanted.set(it.id, it.url.trim());
    }
    let applied = 0;
    const entries = data.entries.map((e) => {
      const url = wanted.get(e.id);
      if (
        url === undefined ||
        isTrashed(e) ||
        e.fields.url ||
        !typeDef(e.type).fields.some((f) => f.key === 'url')
      ) {
        return e;
      }
      const next = updatedEntry(
        e,
        { type: e.type, name: e.name, icon: e.icon, fields: { ...e.fields, url } },
        this.now(),
      );
      applied++;
      return { ...next, updatedAt: e.updatedAt }; // correggere un URL non conta come modifica dei dati
    });
    if (applied > 0) await this.commit({ ...data, entries });
    return applied;
  }

  /** "Accesso a un sito" -> "Credenziali multiple": stessi dati, in più i campi per PIN e codici. */
  async convertToMultiple(id: string): Promise<EntryView> {
    const { data } = this.requireUnlocked();
    const old = this.find(id);
    if (old.type !== 'login')
      throw new AppError('INVALID_INPUT', 'Si possono convertire solo gli accessi a un sito.');
    const n = normalizeInput({
      type: 'credenziali_multiple',
      name: old.name,
      icon: old.icon,
      fields: old.fields,
    });
    const entry: VaultEntry = { ...old, type: n.type, fields: n.fields, updatedAt: this.now() };
    await this.commit({ ...data, entries: data.entries.map((e) => (e.id === id ? entry : e)) });
    return VaultService.view(entry);
  }

  cancelImport(): void {
    this.pendingImport = null;
    this.lastReport = null;
  }

  /** Testo del report delle righe scartate dell'ultima importazione (CSV con ';'). Senza password né note. */
  importReport(): string {
    this.requireUnlocked();
    if (!this.lastReport) {
      throw new AppError(
        'INVALID_INPUT',
        'Non ci sono righe da segnalare per questa importazione.',
      );
    }
    return buildImportReport(this.lastReport.fileName, this.lastReport.items);
  }

  // ---------- backup cifrato ----------

  /** Controlla la master password con il vault già sbloccato (stessa protezione contro i tentativi dello sblocco). */
  private async verifyCurrentPassword(
    password: string,
    badMessage = 'Master password errata: il backup non è stato creato.',
  ): Promise<void> {
    this.guardAttempts();
    const bytes = await this.o.storage.read();
    if (!bytes) throw new AppError('WRONG_STATE', 'Nessun vault.');
    try {
      lockVault(await verifyPassword(bytes, String(password)));
      this.failures = 0;
    } catch (e) {
      if (e instanceof VaultError && e.code === 'BAD_PASSWORD') {
        this.registerFailure();
        throw new AppError('BAD_PASSWORD', badMessage);
      }
      throw e;
    }
  }

  /**
   * Cambia la master password: chiede quella attuale (con la protezione contro i tentativi) e valida la nuova
   * come in fase di creazione. Dati e recovery key restano validi; prima si conserva una copia del file attuale.
   */
  async changeMasterPassword(oldPassword: string, newPassword: string): Promise<void> {
    const { vault } = this.requireUnlocked();
    await this.verifyCurrentPassword(
      oldPassword,
      'Master password attuale errata: non è stato cambiato nulla.',
    );
    this.checkMasterPassword(newPassword);
    if (newPassword === oldPassword) {
      throw new AppError(
        'INVALID_INPUT',
        'La nuova master password deve essere diversa da quella attuale.',
      );
    }
    await this.o.storage.snapshot?.('prima-cambio-password');
    const bytes = await changePassword(vault, newPassword, this.o.kdfN);
    await this.o.storage.write(bytes);
  }

  /** Nome file proposto: ApexCore-Backup-AAAA-MM-GG-HHmm.vpbackup (ora locale; i vecchi ApexVault-Backup-* si ripristinano lo stesso). */
  backupFileName(): string {
    const d = new Date(this.now());
    const p = (n: number) => String(n).padStart(2, '0');
    return `ApexCore-Backup-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${BACKUP_EXTENSION}`;
  }

  /**
   * Crea il backup cifrato con la master password. La password va reinserita ogni volta, anche a vault
   * sbloccato: chi trova il PC sbloccato non può portarsi via una copia del vault.
   */
  async createBackup(password: string): Promise<{ bytes: Uint8Array; entries: number }> {
    const { data } = this.requireUnlocked();
    await this.verifyCurrentPassword(password);
    const bytes = await sealBackup(encodeVaultData(data), String(password), {
      now: this.now(),
      kdfN: this.o.kdfN,
    });
    return { bytes, entries: data.entries.length };
  }

  /**
   * Esportazione IN CHIARO delle voci attive (non del cestino) in CSV. Richiede di nuovo la master password,
   * con la stessa protezione contro i tentativi dello sblocco. Il testo non viene mai conservato qui.
   */
  async exportPlainCsv(password: string): Promise<{ text: string; count: number }> {
    const { data } = this.requireUnlocked();
    await this.verifyCurrentPassword(password);
    const active = data.entries.filter((e) => !isTrashed(e));
    return { text: buildPlainCsv(active), count: active.length };
  }

  /** Memorizza il file scelto; la password si chiede dopo. */
  stageBackup(fileName: string, bytes: Uint8Array): void {
    this.requireUnlocked();
    this.pendingRestore = null;
    this.stagedBackup = { fileName, bytes };
  }

  /** Decifra il backup con la sua password. Non modifica il vault attuale in nessun caso. */
  async previewBackup(password: string): Promise<RestorePreview> {
    const { data } = this.requireUnlocked();
    const staged = this.stagedBackup;
    if (!staged) throw new AppError('INVALID_INPUT', 'Nessun backup scelto.');
    let opened;
    try {
      opened = await openBackup(staged.bytes, String(password));
    } catch (e) {
      if (e instanceof VaultError) {
        if (e.code === 'BAD_PASSWORD') {
          throw new AppError(
            'BACKUP_BAD_PASSWORD',
            'Password del backup errata (oppure il file è stato modificato). Il vault attuale non è stato toccato.',
          );
        }
        if (e.code === 'UNSUPPORTED') {
          throw new AppError(
            'BACKUP_UNSUPPORTED',
            'Questo backup è stato creato da una versione più recente dell’app.',
          );
        }
        throw new AppError(
          'BACKUP_INVALID',
          'Il file scelto non è un backup valido di ApexCore Password Manager.',
        );
      }
      throw e;
    }
    let restored: VaultData;
    try {
      restored = decodeVaultData(opened.plaintext).data;
    } catch (e) {
      if (e instanceof VaultError && e.code === 'UNSUPPORTED') {
        throw new AppError(
          'BACKUP_UNSUPPORTED',
          'Questo backup è stato creato da una versione più recente dell’app.',
        );
      }
      throw new AppError('BACKUP_INVALID', 'Il contenuto del backup non è valido.');
    } finally {
      opened.plaintext.fill(0);
    }
    this.pendingRestore = {
      fileName: staged.fileName,
      createdAt: opened.createdAt,
      data: restored,
    };
    const merge = mergeBackup(data.entries, restored.entries);
    return {
      fileName: staged.fileName,
      createdAt: opened.createdAt,
      entries: restored.entries.filter((e) => !isTrashed(e)).length,
      trashed: restored.entries.filter(isTrashed).length,
      added: merge.added,
      updated: merge.updated,
      unchanged: merge.unchanged,
    };
  }

  /**
   * Applica il backup già decifrato. "merge" aggiunge/aggiorna senza eliminare nulla; "replace" sostituisce
   * tutto il vault dopo aver conservato una copia del file attuale accanto ad esso.
   */
  async confirmRestore(
    mode: 'merge' | 'replace',
  ): Promise<{ added: number; updated: number; total: number }> {
    const { data } = this.requireUnlocked();
    const pending = this.pendingRestore;
    if (!pending) throw new AppError('INVALID_INPUT', 'Nessun ripristino in corso.');
    if (mode !== 'merge' && mode !== 'replace')
      throw new AppError('INVALID_INPUT', 'Modalità non valida.');
    const now = this.now();
    let next: VaultData;
    let added: number;
    let updated = 0;
    if (mode === 'merge') {
      const m = mergeBackup(data.entries, pending.data.entries);
      next = { ...data, entries: purgeExpiredTrash(m.entries, now) };
      ({ added, updated } = m);
    } else {
      next = { ...data, entries: purgeExpiredTrash(pending.data.entries, now) };
      added = next.entries.length;
      const stamp = new Date(now).toISOString().replace(/\D/g, '').slice(2, 12);
      await this.o.storage.snapshot?.(`prima-ripristino-${stamp}`);
    }
    await this.commit(next);
    this.pendingRestore = null;
    this.stagedBackup = null;
    return { added, updated, total: next.entries.length };
  }

  cancelRestore(): void {
    this.pendingRestore = null;
    this.stagedBackup = null;
  }

  // ---------- appunti ----------

  /** Copia un campo negli appunti (dal main: il valore non transita dal renderer) e lo cancella dopo N secondi. */
  copyField(id: string, key: string): { clearsInSeconds: number } {
    return this.copyText(
      this.revealField(id, key) ||
        (() => {
          throw new AppError('INVALID_INPUT', 'Campo vuoto.');
        })(),
    );
  }

  /**
   * Copia un testo qualsiasi (password generata, recovery key) con lo stesso svuotamento automatico.
   * Non richiede il vault sbloccato: serve anche durante la configurazione iniziale.
   */
  copyText(text: string): { clearsInSeconds: number } {
    if (typeof text !== 'string' || text.length === 0 || text.length > 10_000) {
      throw new AppError('INVALID_INPUT', 'Testo da copiare non valido.');
    }
    const seconds = this.o.clipboardClearSeconds ?? 30;
    this.o.clipboard.writeText(text);
    this.lastCopied = text;
    if (this.clipboardTimer) clearTimeout(this.clipboardTimer);
    this.clipboardTimer = setTimeout(() => this.clearClipboardNow(), seconds * 1000);
    this.clipboardTimer.unref?.();
    return { clearsInSeconds: seconds };
  }

  /** Svuota gli appunti solo se contengono ancora ciò che abbiamo copiato noi. */
  private clearClipboardNow(): void {
    if (this.clipboardTimer) clearTimeout(this.clipboardTimer);
    this.clipboardTimer = null;
    const copied = this.lastCopied;
    this.lastCopied = null;
    if (copied === null) return;
    const wipeIfUnchanged = (current: string) => {
      if (current === copied) this.o.clipboard.writeText('');
    };
    const current = this.o.clipboard.readText();
    if (typeof current === 'string') wipeIfUnchanged(current);
    else void current.then(wipeIfUnchanged, () => undefined);
  }
}
