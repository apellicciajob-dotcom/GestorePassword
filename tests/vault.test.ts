import { describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import {
  changePassword,
  createVault,
  lockVault,
  parseRecoveryKey,
  sealVault,
  unlockWithDevice,
  unlockWithRecoveryKey,
  verifyPassword,
  VaultError,
} from '../core';

const N = 2 ** 15; // minimo consentito: test veloci
const enc = (s: string) => new TextEncoder().encode(s);
const dec = (b: Uint8Array) => new TextDecoder().decode(b);
const device = () => new Uint8Array(randomBytes(32));
const chal = () => new Uint8Array(randomBytes(32));

async function expectCode(p: Promise<unknown>, code: string) {
  await expect(p).rejects.toMatchObject({ name: 'VaultError', code });
}

describe('vault: creazione e sblocco a due fasi', () => {
  it('round-trip con password + segreto dispositivo', async () => {
    const dev = device();
    const { fileBytes, vault } = await createVault({
      password: 'Pässword-segreta!',
      deviceSecret: dev,
      deviceChallenge: chal(),
      plaintext: enc('{"entries":["gmail"]}'),
      kdfN: N,
    });
    const v1 = await verifyPassword(fileBytes, 'Pässword-segreta!');
    expect(v1.needsDeviceFactor).toBe(true);
    const u = await unlockWithDevice(v1, dev);
    expect(dec(u.plaintext)).toBe('{"entries":["gmail"]}');
    expect(u.vmk).toEqual(vault.vmk);
  });

  it('il file su disco non contiene il testo in chiaro', async () => {
    const { fileBytes } = await createVault({
      password: 'pw',
      deviceSecret: device(),
      deviceChallenge: chal(),
      plaintext: enc('PASSWORD-SEGRETISSIMA-gmail.com'),
      kdfN: N,
    });
    const text = new TextDecoder().decode(fileBytes);
    expect(text).not.toContain('SEGRETISSIMA');
    expect(text).not.toContain('gmail');
  });

  it('password errata -> BAD_PASSWORD (prima del secondo fattore)', async () => {
    const { fileBytes } = await createVault({
      password: 'giusta',
      deviceSecret: device(),
      deviceChallenge: chal(),
      plaintext: enc('x'),
      kdfN: N,
    });
    await expectCode(verifyPassword(fileBytes, 'sbagliata'), 'BAD_PASSWORD');
  });

  it('segreto dispositivo errato o mancante -> rifiutato', async () => {
    const { fileBytes } = await createVault({
      password: 'pw',
      deviceSecret: device(),
      deviceChallenge: chal(),
      plaintext: enc('x'),
      kdfN: N,
    });
    const v1 = await verifyPassword(fileBytes, 'pw');
    await expectCode(unlockWithDevice(v1, device()), 'BAD_SECOND_FACTOR');
    await expectCode(unlockWithDevice(v1, null), 'SECOND_FACTOR_REQUIRED');
  });

  it('modalità degradata senza dispositivo: funziona e lo dichiara', async () => {
    const { fileBytes } = await createVault({
      password: 'pw',
      deviceSecret: null,
      plaintext: enc('ok'),
      kdfN: N,
    });
    const v1 = await verifyPassword(fileBytes, 'pw');
    expect(v1.needsDeviceFactor).toBe(false);
    expect(dec((await unlockWithDevice(v1, null)).plaintext)).toBe('ok');
  });
});

describe('vault: recovery key', () => {
  it('apre il vault al posto del dispositivo, ma serve la password', async () => {
    const { fileBytes, recoveryKey } = await createVault({
      password: 'pw',
      deviceSecret: device(),
      deviceChallenge: chal(),
      plaintext: enc('dati'),
      kdfN: N,
    });
    expect(recoveryKey).toMatch(/^([0-9A-Z]{4}-){12}[0-9A-Z]{4}$/);
    await expectCode(verifyPassword(fileBytes, 'altra'), 'BAD_PASSWORD');
    const v1 = await verifyPassword(fileBytes, 'pw');
    const u = await unlockWithRecoveryKey(v1, recoveryKey.toLowerCase().replaceAll('-', ' '));
    expect(dec(u.plaintext)).toBe('dati');
  });

  it('recovery key errata o malformata -> BAD_SECOND_FACTOR', async () => {
    const { fileBytes, recoveryKey } = await createVault({
      password: 'pw',
      deviceSecret: device(),
      deviceChallenge: chal(),
      plaintext: enc('x'),
      kdfN: N,
    });
    const v1 = await verifyPassword(fileBytes, 'pw');
    const wrong = (recoveryKey.startsWith('A') ? 'B' : 'A') + recoveryKey.slice(1);
    await expectCode(unlockWithRecoveryKey(v1, wrong), 'BAD_SECOND_FACTOR');
    expect(() => parseRecoveryKey('troppo-corta')).toThrow(VaultError);
  });
});

describe('vault: salvataggio, cambio password, manomissioni', () => {
  it('ogni salvataggio usa un nonce nuovo e il contenuto si rilegge', async () => {
    const dev = device();
    const { fileBytes, vault } = await createVault({
      password: 'pw',
      deviceSecret: dev,
      deviceChallenge: chal(),
      plaintext: enc('uno'),
      kdfN: N,
    });
    const f2 = await sealVault(vault, enc('due'));
    const f3 = await sealVault(vault, enc('due'));
    expect(JSON.parse(dec(f2)).data.n).not.toBe(JSON.parse(dec(f3)).data.n);
    expect(JSON.parse(dec(fileBytes)).data.n).not.toBe(JSON.parse(dec(f2)).data.n);
    const u = await unlockWithDevice(await verifyPassword(f3, 'pw'), dev);
    expect(dec(u.plaintext)).toBe('due');
  });

  it('cambio password: la vecchia non vale più; dispositivo e recovery restano validi', async () => {
    const dev = device();
    const { vault, recoveryKey } = await createVault({
      password: 'vecchia',
      deviceSecret: dev,
      deviceChallenge: chal(),
      plaintext: enc('d'),
      kdfN: N,
    });
    const nuovo = await changePassword(vault, 'nuova', N);
    await expectCode(verifyPassword(nuovo, 'vecchia'), 'BAD_PASSWORD');
    const v1 = await verifyPassword(nuovo, 'nuova');
    expect(dec((await unlockWithDevice(v1, dev)).plaintext)).toBe('d');
    expect(
      dec(
        (await unlockWithRecoveryKey(await verifyPassword(nuovo, 'nuova'), recoveryKey)).plaintext,
      ),
    ).toBe('d');
  });

  it('dati manomessi -> CORRUPT', async () => {
    const dev = device();
    const { fileBytes } = await createVault({
      password: 'pw',
      deviceSecret: dev,
      deviceChallenge: chal(),
      plaintext: enc('segreto'),
      kdfN: N,
    });
    const f = JSON.parse(dec(fileBytes));
    const ct = Buffer.from(f.data.c, 'base64');
    ct[0] ^= 1;
    f.data.c = ct.toString('base64');
    const v1 = await verifyPassword(enc(JSON.stringify(f)), 'pw');
    await expectCode(unlockWithDevice(v1, dev), 'CORRUPT');
  });

  it('flag deviceFactor o parametri KDF manomessi -> rifiutati', async () => {
    const { fileBytes } = await createVault({
      password: 'pw',
      deviceSecret: device(),
      deviceChallenge: chal(),
      plaintext: enc('x'),
      kdfN: N,
    });
    const base = JSON.parse(dec(fileBytes));
    const weak = { ...base, kdf: { ...base.kdf, N: 2 ** 10 } };
    await expectCode(verifyPassword(enc(JSON.stringify(weak)), 'pw'), 'WEAK_PARAMS');
    const huge = { ...base, kdf: { ...base.kdf, N: 2 ** 25 } };
    await expectCode(verifyPassword(enc(JSON.stringify(huge)), 'pw'), 'WEAK_PARAMS');
    const bad = { ...base, version: 99 };
    await expectCode(verifyPassword(enc(JSON.stringify(bad)), 'pw'), 'UNSUPPORTED');
    await expectCode(verifyPassword(enc('non json'), 'pw'), 'CORRUPT');
  });

  it('lockVault azzera le chiavi in memoria', async () => {
    const { vault } = await createVault({
      password: 'pw',
      deviceSecret: device(),
      deviceChallenge: chal(),
      plaintext: enc('x'),
      kdfN: N,
    });
    lockVault(vault);
    expect(vault.vmk.every((b) => b === 0)).toBe(true);
    expect(vault.secret.every((b) => b === 0)).toBe(true);
  });

  it('parametri di default: scrypt N=2^17, r=8, p=1', async () => {
    const { fileBytes } = await createVault({
      password: 'pw',
      deviceSecret: null,
      plaintext: enc('x'),
    });
    expect(JSON.parse(dec(fileBytes)).kdf).toMatchObject({ alg: 'scrypt', N: 131072, r: 8, p: 1 });
  });
});
