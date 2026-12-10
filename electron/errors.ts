import { tr, VaultError } from '../core';

/** Errore applicativo con codice stabile e messaggio già pronto per l'utente (in italiano). */
export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(tr(message));
    this.name = 'AppError';
  }
}

const VAULT_MESSAGES: Record<string, string> = {
  BAD_PASSWORD: 'Master password errata.',
  BAD_SECOND_FACTOR: 'Recovery key o secondo fattore non validi.',
  SECOND_FACTOR_REQUIRED: 'Questo vault richiede il secondo fattore, che non è disponibile.',
  CORRUPT: 'Il file del vault è danneggiato o è stato modificato.',
  UNSUPPORTED: 'Il file del vault ha un formato non supportato da questa versione.',
  WEAK_PARAMS: 'Il file del vault usa parametri di sicurezza non accettabili.',
};

/** Converte qualunque errore in { code, message } sicuro da mostrare (mai dettagli interni). */
export function describeError(e: unknown): { code: string; message: string } {
  if (e instanceof AppError) return { code: e.code, message: e.message };
  if (e instanceof VaultError) {
    // INVALID_INPUT porta già un messaggio per l'utente; gli altri usano testi fissi.
    return {
      code: e.code,
      message:
        e.code === 'INVALID_INPUT'
          ? tr(e.message)
          : tr(VAULT_MESSAGES[e.code] ?? 'Operazione non riuscita.'),
    };
  }
  return { code: 'INTERNAL', message: tr('Errore interno. Riprova.') };
}
