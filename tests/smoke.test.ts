import { describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';

describe('setup di test', () => {
  it('il CSPRNG di Node è disponibile', () => {
    expect(randomBytes(16)).toHaveLength(16);
  });
});
