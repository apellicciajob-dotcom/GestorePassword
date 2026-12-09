/**
 * Selezione dell'adapter del secondo fattore.
 *
 * STATO ATTUALE (temporaneo): secondo fattore DISATTIVATO -> solo master password.
 * Motivo: le credenziali Windows Hello del PC di sviluppo sono danneggiate (errore di sistema),
 * quindi non è stato possibile verificare l'addon. Per riattivare: impostare la variabile
 * d'ambiente VP_SECOND_FACTOR=windows-hello (poi si renderà una vera impostazione).
 */
import type { SecondFactorProvider } from '../../core';
import { NoSecondFactor } from './noSecondFactor';
import { WindowsHelloProvider } from './windowsHello';

export function createSecondFactor(opts: {
  credentialName: () => Promise<string>;
  getWindowHandle: () => Buffer | undefined;
}): SecondFactorProvider {
  if (process.env.VP_SECOND_FACTOR === 'windows-hello') {
    // Il nome è asincrono (letto dalla config): lo risolviamo al primo uso.
    let provider: WindowsHelloProvider | undefined;
    const get = async () =>
      (provider ??= new WindowsHelloProvider(await opts.credentialName(), opts.getWindowHandle));
    return {
      getStatus: async () => (await get()).getStatus(),
      enroll: async () => (await get()).enroll(),
      deriveSecret: async (c) => (await get()).deriveSecret(c),
      remove: async () => (await get()).remove(),
    };
  }
  return new NoSecondFactor();
}
