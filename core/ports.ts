/**
 * Porte (interfacce) del core: i punti in cui il codice indipendente dalla piattaforma
 * chiede servizi alla piattaforma. Ogni piattaforma fornisce il proprio adapter:
 *   - Desktop Windows : file system Node + Windows Hello (addon nativo, electron/os-auth)
 *   - Android (futuro): storage Capacitor + BiometricPrompt/Keystore (plugin Capacitor)
 * Il core NON importa mai Node, Electron, DOM o Capacitor.
 */

/** Persistenza del blob cifrato del vault (il core passa solo byte già cifrati). */
export interface VaultStorage {
  /** Restituisce i byte del vault, o null se non esiste ancora (primo avvio). */
  read(): Promise<Uint8Array | null>;
  /** Scrive in modo atomico (nessun file a metà in caso di crash). */
  write(data: Uint8Array): Promise<void>;
  /**
   * Conserva una copia del vault attuale con un'etichetta (es. prima di una migrazione di formato).
   * Non sovrascrive una copia già esistente con la stessa etichetta. Facoltativa.
   */
  snapshot?(label: string): Promise<void>;
}

export type SecondFactorStatus =
  | { available: true; kind: 'biometric' | 'device-pin' | 'device-credential' }
  | { available: false; reason: string };

/**
 * Secondo fattore legato al dispositivo. Il contratto è crittografico, non un booleano:
 * il sistema operativo rilascia un segreto stabile solo dopo la verifica dell'utente
 * (volto/impronta/PIN di sistema). Il core lo mescola alla chiave derivata dalla master password.
 *   - Windows: firma deterministica di un challenge con chiave Windows Hello (KeyCredentialManager)
 *   - Android: chiave Keystore con autenticazione utente richiesta, sbloccata da BiometricPrompt
 */
export interface SecondFactorProvider {
  /** Dice se il dispositivo supporta il fattore (per il fallback con avviso in UI). */
  getStatus(): Promise<SecondFactorStatus>;
  /** Crea la credenziale legata al dispositivo (una tantum, al setup). */
  enroll(): Promise<void>;
  /**
   * Chiede la verifica all'utente e restituisce il segreto (>= 32 byte, stabile nel tempo),
   * ottenuto firmando `challenge` (salvato nell'intestazione del vault).
   * Lancia un errore se la verifica fallisce o viene annullata.
   */
  deriveSecret(challenge: Uint8Array, promptReason: string): Promise<Uint8Array>;
  /** Rimuove la credenziale del dispositivo (reset / disattivazione). */
  remove(): Promise<void>;
}

/** Insieme di adapter che una piattaforma deve fornire al core. */
export interface PlatformAdapters {
  storage: VaultStorage;
  secondFactor: SecondFactorProvider;
}
