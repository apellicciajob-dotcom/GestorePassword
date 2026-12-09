export type VaultErrorCode =
  | 'BAD_PASSWORD' // master password errata (o file stage 1 manomesso)
  | 'BAD_SECOND_FACTOR' // segreto del dispositivo / recovery key errati
  | 'SECOND_FACTOR_REQUIRED' // il vault richiede il fattore dispositivo ma non è stato fornito
  | 'CORRUPT' // file non valido o manomesso
  | 'UNSUPPORTED' // versione/algoritmo sconosciuti
  | 'WEAK_PARAMS' // parametri KDF fuori dai limiti consentiti
  | 'INVALID_INPUT'; // dati inseriti dall'utente non validi

/** Errore con codice stabile: la UI mostra messaggi generici, mai dettagli crittografici. */
export class VaultError extends Error {
  constructor(
    public readonly code: VaultErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'VaultError';
  }
}
