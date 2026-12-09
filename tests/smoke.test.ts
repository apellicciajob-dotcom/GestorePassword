import { describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import { appTitle } from '../src/lib/greeting';

describe('setup di test', () => {
  it('formatta il titolo', () => {
    expect(appTitle('0.1.0')).toBe('VaultPersonale v0.1.0');
  });

  it('il CSPRNG di Node è disponibile', () => {
    expect(randomBytes(16)).toHaveLength(16);
  });
});
