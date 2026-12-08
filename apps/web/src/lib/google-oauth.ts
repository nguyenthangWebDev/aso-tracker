/**
 * Google sign-in through our own domain (so Google's consent screen shows
 * appranktracker.com, not the Supabase project domain). We run the OAuth code
 * flow ourselves (PKCE + state + nonce), then hand the ID token to Supabase via
 * signInWithIdToken. Supabase checks the token's audience against the Google
 * client ID configured in its Google provider, so both must use the same client.
 *
 * Enabled only when GOOGLE_CLIENT_SECRET is set (Worker secret); otherwise the
 * login page falls back to Supabase's hosted OAuth flow.
 */
export const GOOGLE_COOKIE = 'g_oauth';
export const GOOGLE_CALLBACK_PATH = '/auth/google/callback';
const AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
export const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';

export type GoogleOAuthConfig = { clientId: string; clientSecret: string };

export function googleConfig(): GoogleOAuthConfig | null {
  const clientId = process.env.GOOGLE_CLIENT_ID ?? '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET ?? '';
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

export type FlowState = { state: string; verifier: string; nonce: string; next: string };

function b64url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function randomToken(bytes = 32): string {
  return b64url(crypto.getRandomValues(new Uint8Array(bytes)));
}

async function sha256(input: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input)));
}

/** PKCE S256 challenge. */
export async function pkceChallenge(verifier: string): Promise<string> {
  return b64url(await sha256(verifier));
}

/** Google gets the hashed nonce; Supabase gets the raw one and hashes it itself (hex). */
export async function hashNonce(nonce: string): Promise<string> {
  return Array.from(await sha256(nonce), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function newFlow(next: string): FlowState {
  return { state: randomToken(), verifier: randomToken(48), nonce: randomToken(), next };
}

export async function authorizeUrl(cfg: GoogleOAuthConfig, origin: string, flow: FlowState): Promise<string> {
  const p = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: origin + GOOGLE_CALLBACK_PATH,
    response_type: 'code',
    scope: 'openid email profile',
    state: flow.state,
    nonce: await hashNonce(flow.nonce),
    code_challenge: await pkceChallenge(flow.verifier),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  });
  return `${AUTH_ENDPOINT}?${p}`;
}

export function encodeFlow(flow: FlowState): string {
  return b64url(new TextEncoder().encode(JSON.stringify(flow)));
}

export function decodeFlow(raw: string | undefined): FlowState | null {
  if (!raw || raw.length > 2000) return null;
  try {
    const bin = atob(raw.replace(/-/g, '+').replace(/_/g, '/'));
    const v = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    if (typeof v?.state !== 'string' || typeof v?.verifier !== 'string' || typeof v?.nonce !== 'string' || typeof v?.next !== 'string') return null;
    return v as FlowState;
  } catch {
    return null;
  }
}

/** Constant-time string compare for the state parameter. */
export function sameState(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
