import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  OLD_YEARS,
  WEAK_BITS,
  auditEntries,
  isCommonPassword,
  isValidShortcut,
  mergeSettings,
  type VaultEntry,
  type VaultStorage,
} from '../core';
import { VaultService, type ShortcutPort } from '../electron/vault-service';

const YEAR = 365.25 * 86_400_000;
const NOW = Date.UTC(2026, 11, 9);
const E = (id: string, password: string, extra: Partial<VaultEntry> = {}): VaultEntry => ({
  id,
  type: 'login',
  name: id,
  fields: password ? { password } : {},
  createdAt: NOW - YEAR / 2,
  updatedAt: NOW,
  passwordChangedAt: NOW - YEAR / 2,
  ...extra,
});
const STRONG = 'Zq7#kP2!vL9@xW4$mN8^';

describe('audit delle password', () => {
  it('duplicate: gruppi con la stessa password, senza mostrare la password', () => {
    const r = auditEntries(
      [E('a', STRONG), E('b', STRONG), E('c', STRONG + 'x'), E('d', 'Altra-Password-Lunga-77!')],
      NOW,
    );
    expect(r.duplicates).toHaveLength(1);
    expect(r.duplicates[0]!.entries.map((e) => e.id)).toEqual(['a', 'b']);
    expect(JSON.stringify(r)).not.toContain(STRONG);
    expect(r.checked).toBe(4);
  });
  it('deboli: sotto soglia o password comuni, anche se lunghe in apparenza', () => {
    const r = auditEntries(
      [E('corta', 'abc12'), E('comune', 'Password123!'), E('forte', STRONG), E('ciao', 'ciao2024')],
      NOW,
    );
    expect(r.weak.map((w) => w.id).sort()).toEqual(['ciao', 'comune', 'corta']);
    expect(r.weak.find((w) => w.id === 'comune')!.reason).toBe('comune');
    expect(r.weak.find((w) => w.id === 'corta')!.bits).toBeLessThan(WEAK_BITS);
  });
  it("vecchie: oltre 2 anni dall'ultimo cambio; senza data si usa la creazione", () => {
    const r = auditEntries(
      [
        E('vecchia', STRONG, { passwordChangedAt: NOW - 3 * YEAR }),
        E('limite', STRONG + '1', { passwordChangedAt: NOW - (OLD_YEARS - 0.1) * YEAR }),
        E('senza-data', STRONG + '2', { passwordChangedAt: undefined, createdAt: NOW - 5 * YEAR }),
      ],
      NOW,
    );
    expect(r.old.map((o) => o.id)).toEqual(['senza-data', 'vecchia']);
    expect(r.old[0]!.years).toBeGreaterThanOrEqual(4.9);
  });
  it('ignora cestino, voci senza password, PIN e note', () => {
    const r = auditEntries(
      [
        E('cestino', 'abc', { deletedAt: 1 }),
        E('senza', ''),
        { ...E('pin', ''), type: 'pin', fields: { pin: '1234' } },
        { ...E('nota', ''), type: 'nota_sicura', fields: { contenuto: 'x' } },
        E('ok', STRONG),
      ],
      NOW,
    );
    expect(r).toMatchObject({ checked: 1, weak: [], duplicates: [], old: [] });
  });
  it('password comuni: varianti con maiuscole, cifre o simboli finali', () => {
    for (const p of [
      'password',
      'PASSWORD',
      'Password1',
      'password2026!',
      'Qwerty123',
      'ciao',
      '123456',
    ])
      expect(isCommonPassword(p)).toBe(true);
    for (const p of [STRONG, 'cavallo-batteria-graffetta-72', 'MiaPasswordUnica'])
      expect(isCommonPassword(p)).toBe(false);
  });
});

describe('scorciatoia: validazione', () => {
  it('formati validi e non validi', () => {
    for (const s of ['Ctrl+Alt+L', 'Ctrl+Shift+K', 'Alt+F4', 'Super+9', 'Ctrl+Alt+Shift+Z', ''])
      expect(isValidShortcut(s)).toBe(true);
    for (const s of [
      'L',
      'Shift+L',
      'Ctrl',
      'Ctrl+Alt',
      'Ctrl+Ctrl+L',
      'Ctrl+Alt+Shift+Super+L',
      'Ctrl+ab',
      'Ctrl+F25',
      'Hyper+L',
      5,
      null,
      'Ctrl+Alt+'.repeat(10),
    ]) {
      expect(isValidShortcut(s)).toBe(false);
    }
  });
  it('impostazioni: predefinita Ctrl+Alt+L, non valida rifiutata', () => {
    expect(DEFAULT_SETTINGS.lockShortcut).toBe('Ctrl+Alt+L');
    expect(mergeSettings(DEFAULT_SETTINGS, { lockShortcut: 'Ctrl+Alt+K' }).lockShortcut).toBe(
      'Ctrl+Alt+K',
    );
    expect(() => mergeSettings(DEFAULT_SETTINGS, { lockShortcut: 'L' })).toThrow(/Scorciatoia/);
  });
});

function setup(taken: Set<string>) {
  let bytes: Uint8Array | null = null;
  const storage: VaultStorage = {
    read: async () => (bytes ? new Uint8Array(bytes) : null),
    write: async (d) => {
      bytes = new Uint8Array(d);
    },
  };
  const registered: string[] = [];
  let handler: (() => void) | null = null;
  const shortcut: ShortcutPort = {
    register(acc, h) {
      if (taken.has(acc)) return { ok: false };
      registered.push(acc);
      handler = h;
      return { ok: true };
    },
    unregister() {
      registered.length = 0;
      handler = null;
    },
  };
  let locks = 0;
  let shown = 0;
  let saved: unknown;
  const svc = new VaultService({
    storage,
    settings: { load: async () => saved as never, save: async (s) => void (saved = s) },
    secondFactor: {
      getStatus: async () => ({ available: false, reason: 'off' }),
      enroll: async () => {},
      deriveSecret: async () => new Uint8Array(),
      remove: async () => {},
    },
    clipboard: { writeText() {}, readText: () => '' },
    shortcut,
    onLocked: () => void locks++,
    onShortcut: () => void shown++,
    kdfN: 2 ** 15,
  });
  return {
    svc,
    registered,
    press: () => handler?.(),
    locks: () => locks,
    shown: () => shown,
    saved: () => saved,
  };
}
const PW = 'Correct-Horse-Battery-2026!';
async function ready(taken = new Set<string>()) {
  const c = setup(taken);
  await c.svc.beginSetup(PW);
  await c.svc.confirmSetup();
  return c;
}

describe('scorciatoia globale nel servizio', () => {
  it('si registra, blocca quando premuta, resta attiva anche a vault bloccato', async () => {
    const c = await ready();
    expect(c.registered).toEqual(['Ctrl+Alt+L']);
    expect(c.svc.getShortcutStatus()).toEqual({ shortcut: 'Ctrl+Alt+L', registered: true });
    c.press();
    expect(c.locks()).toBe(1);
    expect(c.registered).toEqual(['Ctrl+Alt+L']); // resta attiva: serve a riportare davanti lo sblocco
    expect(c.shown()).toBe(1);
    c.press(); // già bloccato: porta solo la finestra davanti
    expect(c.locks()).toBe(1);
    expect(c.shown()).toBe(2);
    expect(() => c.svc.listEntries()).toThrow(/bloccato/);
  });
  it("già usata da un'altra app: lo stato lo dice con un messaggio, non fallisce in silenzio", async () => {
    const c = await ready(new Set(['Ctrl+Alt+L']));
    const st = c.svc.getShortcutStatus();
    expect(st.registered).toBe(false);
    expect(st.message).toMatch(/già usata da un'altra applicazione/);
    expect(st.message).toMatch(/Impostazioni/);
  });
  it('cambiare in una scorciatoia occupata: rifiutato, resta la vecchia e non si salva', async () => {
    const c = await ready(new Set(['Ctrl+Alt+K']));
    await expect(c.svc.updateSettings({ lockShortcut: 'Ctrl+Alt+K' })).rejects.toMatchObject({
      code: 'SHORTCUT_UNAVAILABLE',
    });
    expect(c.registered).toEqual(['Ctrl+Alt+L']);
    expect(c.svc.getSettings().lockShortcut).toBe('Ctrl+Alt+L');
  });
  it('cambiare in una libera, disattivare, e rimettere', async () => {
    const c = await ready();
    await c.svc.updateSettings({ lockShortcut: 'Ctrl+Alt+K' });
    expect(c.registered).toEqual(['Ctrl+Alt+K']);
    expect(c.svc.getShortcutStatus().registered).toBe(true);
    await c.svc.updateSettings({ lockShortcut: '' });
    expect(c.registered).toEqual([]);
    expect(c.svc.getShortcutStatus()).toEqual({ shortcut: '', registered: false });
    await c.svc.updateSettings({ lockShortcut: 'Alt+F9' });
    expect(c.registered).toEqual(['Alt+F9']);
  });
  it("all'avvio, prima dello sblocco, la scorciatoia è già attiva; se occupata lo stato lo dice", async () => {
    const taken = new Set<string>();
    const c = await ready(taken);
    await c.svc.updateSettings({ lockShortcut: 'Ctrl+Alt+K' });
    taken.add('Ctrl+Alt+L'); // nuovo avvio: nel frattempo un'altra app ha preso la combinazione
    const c2 = setup(taken);
    await c2.svc.preloadShortcut();
    expect(c2.registered).toEqual([]);
    taken.clear();
    await c2.svc.preloadShortcut();
    expect(c2.registered).toEqual(['Ctrl+Alt+L']); // senza vault né config nel nuovo servizio: predefinita
  });
  it("l'audit nel servizio non restituisce password", async () => {
    const c = await ready();
    await c.svc.addEntry({ type: 'login', name: 'A', fields: { password: 'Password123!' } });
    await c.svc.addEntry({ type: 'login', name: 'B', fields: { password: 'Password123!' } });
    const r = c.svc.runAudit();
    expect(r.duplicates).toHaveLength(1);
    expect(r.weak).toHaveLength(2);
    expect(JSON.stringify(r)).not.toContain('Password123');
  });
});
