import { describe, expect, it } from 'vitest';
import { authorizeUrl, decodeFlow, encodeFlow, hashNonce, newFlow, pkceChallenge, sameState } from '../src/lib/google-oauth';

describe('google oauth helpers', () => {
  it('PKCE challenge matches RFC 7636 example', async () => {
    expect(await pkceChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  });
  it('hashes nonce as hex sha256', async () => {
    expect(await hashNonce('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
  it('round-trips flow state and rejects junk', () => {
    const f = newFlow('/dashboard');
    expect(decodeFlow(encodeFlow(f))).toEqual(f);
    expect(decodeFlow('not-json')).toBeNull();
    expect(decodeFlow(undefined)).toBeNull();
    expect(decodeFlow('x'.repeat(3000))).toBeNull();
  });
  it('compares state strictly', () => {
    expect(sameState('abc', 'abc')).toBe(true);
    expect(sameState('abc', 'abd')).toBe(false);
    expect(sameState('', '')).toBe(false);
  });
  it('builds an authorize URL on our own domain', async () => {
    const f = newFlow('/x');
    const u = new URL(await authorizeUrl({ clientId: 'cid', clientSecret: 's' }, 'https://appranktracker.com', f));
    expect(u.origin).toBe('https://accounts.google.com');
    expect(u.searchParams.get('redirect_uri')).toBe('https://appranktracker.com/auth/google/callback');
    expect(u.searchParams.get('state')).toBe(f.state);
    expect(u.searchParams.get('nonce')).toBe(await hashNonce(f.nonce));
    expect(u.searchParams.get('code_challenge_method')).toBe('S256');
    expect(u.toString()).not.toContain('secret');
  });
});
