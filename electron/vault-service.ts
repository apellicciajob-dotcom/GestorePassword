/**
 * Servizio del vault (processo main). Orchestra core + adapter di piattaforma e tiene in memoria
 * le chiavi e il contenuto decifrato. NON importa Electron: clipboard e storage sono iniettati,
 * così è testabile senza avviare l'app.
 */
import {
  DEFAULT_SETTINGS,
  createEntry,
  createVault,
  decodeVaultData,
  emptyVaultData,
  encodeVaultData,
  estimateStrength,
  lockVault,
  mergeSettings,
  newDeviceChallenge,
  safeSettings,
  searchEntries,
  sealVault,
  unlockWithDevice,
  unlockWithRecoveryKey,
  updatedEntry,
  verifyPassword,
  VaultError,
  type EntryFull,
  type EntryInput,
  type EntrySummary,
  type PasswordVerified,
  type SecondFactorProvider,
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

export interface VaultServiceOptions {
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
}

const MIN_PASSWORD_LENGTH = 12;
const MIN_PASSWORD_BITS = 60;
const FREE_ATTEMPTS = 3; // tentativi senza attesa; poi attesa crescente

export class VaultService {
  private vault: UnlockedVault | null = null;
  private data: VaultData | null = null;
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
      ? { active: true, message: 'Secondo fattore attivo' }
      : { active: false, message: 'Secondo fattore non attivo - Sicurezza ridotta' };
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
        'Configura VaultPersonale',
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
        `La master password deve avere almeno ${MIN_PASSWORD_LENGTH} caratteri.`,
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
      throw new AppError('RATE_LIMITED', `Troppi tentativi. Riprova tra ${wait} secondi.`);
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
      this.data = decodeVaultData(vault.plaintext);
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
    this.armLockTimer();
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
          'Sblocca VaultPersonale',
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
    this.lockTimer = setTimeout(
      () => this.lockAutomatically(),
      this.settings.autoLockMinutes * 60_000,
    );
    this.lockTimer.unref?.();
  }

  /** L'utente è attivo: riparte il conto alla rovescia. Ignorato se il vault è bloccato. */
  activity(): void {
    if (this.vault) this.armLockTimer();
  }

  getSettings(): Settings {
    this.requireUnlocked();
    return { ...this.settings };
  }

  /** Cambia le impostazioni (solo a vault sbloccato: da bloccato non si può indebolire il blocco). */
  async updateSettings(patch: Partial<Settings>): Promise<Settings> {
    this.requireUnlocked();
    const next = mergeSettings(this.settings, patch);
    await this.o.settings?.save(next);
    this.settings = next;
    this.armLockTimer();
    return { ...next };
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
    const entry = data.entries.find((e) => e.id === id);
    if (!entry) throw new AppError('NOT_FOUND', 'Voce non trovata.');
    return entry;
  }

  private static summary(e: EntryFull): EntrySummary {
    return { id: e.id, name: e.name, url: e.url, username: e.username, updatedAt: e.updatedAt };
  }

  /** Riassunti ordinati per nome sito (senza password né note). `query` opzionale per la ricerca. */
  listEntries(query = ''): EntrySummary[] {
    const { data } = this.requireUnlocked();
    return searchEntries(data.entries, query).map((e) => VaultService.summary(e));
  }

  getEntry(id: string): EntryFull {
    return { ...this.find(id) };
  }

  async addEntry(input: EntryInput): Promise<EntryFull> {
    const { data } = this.requireUnlocked();
    const entry = createEntry(input, this.now());
    await this.commit({ ...data, entries: [...data.entries, entry] });
    return { ...entry };
  }

  async updateEntry(id: string, input: EntryInput): Promise<EntryFull> {
    const { data } = this.requireUnlocked();
    const old = this.find(id);
    const entry = updatedEntry(old, input, this.now());
    await this.commit({ ...data, entries: data.entries.map((e) => (e.id === id ? entry : e)) });
    return { ...entry };
  }

  async deleteEntry(id: string): Promise<void> {
    const { data } = this.requireUnlocked();
    this.find(id);
    await this.commit({ ...data, entries: data.entries.filter((e) => e.id !== id) });
  }

  // ---------- appunti ----------

  /** Copia un campo negli appunti (dal main: la password non transita dal renderer) e lo cancella dopo N secondi. */
  copyField(id: string, field: 'username' | 'password'): { clearsInSeconds: number } {
    if (field !== 'username' && field !== 'password')
      throw new AppError('INVALID_INPUT', 'Campo non valido.');
    return this.copyText(this.find(id)[field]);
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
