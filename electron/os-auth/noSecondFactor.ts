import type { SecondFactorProvider, SecondFactorStatus } from '../../core';
import { AppError } from '../errors';

/**
 * MODALITÀ DEGRADATA TEMPORANEA: nessun secondo fattore (solo master password).
 * È il provider attivo finché Windows Hello non viene riattivato (vedi README e os-auth/index.ts).
 */
export class NoSecondFactor implements SecondFactorProvider {
  async getStatus(): Promise<SecondFactorStatus> {
    return { available: false, reason: 'Secondo fattore disattivato (modalità temporanea)' };
  }
  async enroll(): Promise<void> {
    throw new AppError('SECOND_FACTOR_UNAVAILABLE', 'Il secondo fattore non è attivo.');
  }
  async deriveSecret(): Promise<Uint8Array> {
    throw new AppError('SECOND_FACTOR_UNAVAILABLE', 'Il secondo fattore non è attivo.');
  }
  async remove(): Promise<void> {
    /* niente da rimuovere */
  }
}
