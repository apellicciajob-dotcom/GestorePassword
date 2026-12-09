/**
 * Secondo fattore con Windows Hello (KeyCredentialManager) tramite l'addon nativo
 * native/win-hello. DISATTIVATO per ora e NON verificato end-to-end: sul PC di sviluppo le
 * credenziali Hello risultano danneggiate a livello di sistema (errore 0x80090016). Il codice
 * è mantenuto perché l'architettura resti pronta; si riattiva con VP_SECOND_FACTOR=windows-hello.
 *
 * Il segreto è SHA-256 della firma RSA (deterministica) di un challenge casuale per vault,
 * ottenuta con una chiave non estraibile legata al TPM e sbloccata da volto/impronta/PIN.
 */
import { createHash } from 'node:crypto';
import path from 'node:path';
import type { SecondFactorProvider, SecondFactorStatus } from '../../core';
import { AppError } from '../errors';

interface HelloAddon {
  isSupported(): Promise<boolean>;
  create(name: string, hwnd?: Buffer): Promise<{ status: string; publicKey?: Buffer }>;
  sign(
    name: string,
    challenge: Buffer,
    hwnd?: Buffer,
  ): Promise<{ status: string; signature?: Buffer }>;
  remove(name: string): Promise<void>;
}

function loadAddon(): HelloAddon {
  const rel = ['native', 'win-hello', 'build', 'Release', 'win_hello.node'];
  const candidates = [
    path.join(__dirname, '..', '..', '..', ...rel), // sviluppo: dist-electron/electron/os-auth -> radice
    path.join(process.resourcesPath ?? '', 'app.asar.unpacked', ...rel), // app installata
  ];
  for (const p of candidates) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      return require(p) as HelloAddon;
    } catch {
      /* prova il percorso successivo */
    }
  }
  throw new AppError('SECOND_FACTOR_UNAVAILABLE', 'Modulo nativo Windows Hello non trovato.');
}

export class WindowsHelloProvider implements SecondFactorProvider {
  private addon: HelloAddon | null = null;

  /**
   * @param credentialName nome casuale per installazione (non segreto: vedi limiti nel README)
   * @param getWindowHandle HWND della finestra, per agganciare la finestra di Hello all'app
   */
  constructor(
    private readonly credentialName: string,
    private readonly getWindowHandle: () => Buffer | undefined,
  ) {}

  private hello(): HelloAddon {
    return (this.addon ??= loadAddon());
  }

  async getStatus(): Promise<SecondFactorStatus> {
    if (process.platform !== 'win32') return { available: false, reason: 'Solo su Windows' };
    try {
      return (await this.hello().isSupported())
        ? { available: true, kind: 'device-credential' }
        : { available: false, reason: 'Windows Hello non configurato su questo PC' };
    } catch {
      return { available: false, reason: 'Windows Hello non disponibile' };
    }
  }

  async enroll(): Promise<void> {
    const r = await this.hello().create(this.credentialName, this.getWindowHandle());
    if (r.status !== 'Success')
      throw new AppError('SECOND_FACTOR_FAILED', `Windows Hello: ${r.status}`);
  }

  async deriveSecret(challenge: Uint8Array): Promise<Uint8Array> {
    const r = await this.hello().sign(
      this.credentialName,
      Buffer.from(challenge),
      this.getWindowHandle(),
    );
    if (r.status === 'UserCanceled')
      throw new AppError('SECOND_FACTOR_CANCELLED', 'Verifica annullata.');
    if (r.status !== 'Success' || !r.signature) {
      throw new AppError(
        'SECOND_FACTOR_FAILED',
        `Verifica del dispositivo non riuscita (${r.status}).`,
      );
    }
    return new Uint8Array(createHash('sha256').update('vp/hello/v1').update(r.signature).digest());
  }

  async remove(): Promise<void> {
    await this.hello().remove(this.credentialName);
  }
}
