import { describe, expect, it } from 'vitest';
import { checkNewPassword, normalizeEmail } from '../src/lib/password';

describe('checkNewPassword', () => {
  it('rejects short, long and mismatched passwords', () => {
    expect(checkNewPassword('short', 'short')).toBe('tooShort');
    expect(checkNewPassword('x'.repeat(73), 'x'.repeat(73))).toBe('tooLong');
    expect(checkNewPassword('longenough1', 'longenough2')).toBe('mismatch');
  });
  it('accepts a valid password', () => {
    expect(checkNewPassword('correct horse', 'correct horse')).toBeNull();
  });
});

describe('normalizeEmail', () => {
  it('trims and lower-cases', () => expect(normalizeEmail('  Dev@Studio.COM ')).toBe('dev@studio.com'));
  it('rejects junk', () => {
    expect(normalizeEmail('nope')).toBeNull();
    expect(normalizeEmail(`${'a'.repeat(250)}@x.io`)).toBeNull();
  });
});
