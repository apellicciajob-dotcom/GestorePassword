import { describe, expect, it, vi } from 'vitest';
import { VaultService } from '../electron/vault-service';

describe('VaultService.copyText', () => {
  const make = () => {
    const clip = {
      text: '',
      writeText(t: string) {
        this.text = t;
      },
      readText() {
        return this.text;
      },
    };
    const svc = new VaultService({
      storage: { read: async () => null, write: async () => {} },
      secondFactor: {
        getStatus: async () => ({ available: false, reason: '' }),
        enroll: async () => {},
        deriveSecret: async () => new Uint8Array(),
        remove: async () => {},
      },
      clipboard: clip,
      clipboardClearSeconds: 30,
    });
    return { clip, svc };
  };

  it('copia senza vault sbloccato e svuota dopo 30 s', () => {
    vi.useFakeTimers();
    const { clip, svc } = make();
    expect(svc.copyText('ABCD-EFGH').clearsInSeconds).toBe(30);
    expect(clip.text).toBe('ABCD-EFGH');
    vi.advanceTimersByTime(30_000);
    expect(clip.text).toBe('');
    vi.useRealTimers();
  });

  it('rifiuta testo vuoto, troppo lungo o non stringa', () => {
    const { svc } = make();
    expect(() => svc.copyText('')).toThrow();
    expect(() => svc.copyText('x'.repeat(10_001))).toThrow();
    expect(() => svc.copyText(5 as unknown as string)).toThrow();
  });
});
