import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { VaultService } from '../electron/vault-service';
import type { VaultStorage } from '../core';

// Vault REALE generato con il codice della Fase 4 (formato v1), prima di introdurre i tipi.
const FIXTURE = new Uint8Array(
  readFileSync(new URL('./fixtures/vault-v1.fixture.json', import.meta.url)),
);
const PW = 'Fixture-Password-Solo-Test-2026!';

function make(initial: Uint8Array) {
  let bytes = new Uint8Array(initial);
  const snapshots: Record<string, Uint8Array> = {};
  const storage: VaultStorage = {
    read: async () => new Uint8Array(bytes),
    write: async (d: Uint8Array) => {
      bytes = new Uint8Array(d);
    },
    snapshot: async (label: string) => {
      snapshots[label] ??= new Uint8Array(bytes);
    },
  };
  const svc = new VaultService({
    storage,
    secondFactor: {
      getStatus: async () => ({ available: false, reason: 'off' }),
      enroll: async () => {},
      deriveSecret: async () => new Uint8Array(),
      remove: async () => {},
    },
    clipboard: { writeText() {}, readText: () => '' },
    kdfN: 2 ** 15,
  });
  return {
    svc,
    snapshots,
    get bytes() {
      return bytes;
    },
  };
}

describe('migrazione v1 -> v2 con un vault reale', () => {
  it('lo sblocca, trova le 3 voci come login con tutti i dati', async () => {
    const t = make(FIXTURE);
    await t.svc.unlock(PW);
    const list = t.svc.listEntries();
    expect(list.map((e) => e.name)).toEqual(['Amazon', 'Gmail', 'Società Elettrica']);
    expect(list.every((e) => e.type === 'login')).toBe(true);
    const gmail = t.svc.getEntryForEdit(list.find((e) => e.name === 'Gmail')!.id);
    expect(gmail.fields).toEqual({
      url: 'https://mail.google.com',
      username: 'mario.rossi@gmail.com',
      password: 'Gm@il-Fixture-1',
      note: 'Account personale\nrecupero: 3331234567',
    });
    const el = t.svc.getEntryForEdit(list.find((e) => e.name === 'Società Elettrica')!.id);
    expect(el.fields).toEqual({ username: 'cliente 4411', password: 'Luce&Gas-Fixture-2' });
  });

  it('conserva una copia v1 identica e riscrive il file nel nuovo formato', async () => {
    const t = make(FIXTURE);
    await t.svc.unlock(PW);
    expect(t.snapshots.v1).toEqual(FIXTURE);
    expect(t.bytes).not.toEqual(FIXTURE);
    // Riaprendo il file già migrato non c'è altra migrazione e i dati sono gli stessi.
    const again = make(t.bytes);
    await again.svc.unlock(PW);
    expect(again.snapshots.v1).toBeUndefined();
    expect(again.svc.listEntries().map((e) => e.name)).toEqual([
      'Amazon',
      'Gmail',
      'Società Elettrica',
    ]);
  });

  it('dopo la migrazione si possono aggiungere voci di tutti i tipi', async () => {
    const t = make(FIXTURE);
    await t.svc.unlock(PW);
    await t.svc.addEntry({
      type: 'pin',
      name: 'Bancomat 1',
      fields: { pin: '1234', descrizione: 'Intesa' },
    });
    await t.svc.addEntry({ type: 'nota_sicura', name: 'Codici', fields: { contenuto: 'a\nb' } });
    const again = make(t.bytes);
    await again.svc.unlock(PW);
    expect(again.svc.listEntries()).toHaveLength(5);
  });

  it('password sbagliata: nessuna migrazione né scrittura', async () => {
    const t = make(FIXTURE);
    await expect(t.svc.unlock('sbagliata')).rejects.toThrow();
    expect(t.bytes).toEqual(FIXTURE);
    expect(t.snapshots.v1).toBeUndefined();
  });
});
