import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { safeNextPath } from '@/lib/redirect';
import { GOOGLE_CALLBACK_PATH, GOOGLE_COOKIE, TOKEN_ENDPOINT, decodeFlow, googleConfig, sameState } from '@/lib/google-oauth';

// Google redirects here (?code&state) after the user picks an account.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const origin = (process.env.NEXT_PUBLIC_SITE_URL ?? url.origin).replace(/\/+$/, '');
  const fail = () => NextResponse.redirect(new URL('/login?error=google', origin));

  const jar = await cookies();
  const flow = decodeFlow(jar.get(GOOGLE_COOKIE)?.value);
  jar.delete({ name: GOOGLE_COOKIE, path: '/auth/google' });

  const cfg = googleConfig();
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state') ?? '';
  if (!cfg || !flow || !code || code.length > 2000 || !sameState(state, flow.state)) return fail();

  let idToken: string | undefined;
  try {
    const res = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        redirect_uri: origin + GOOGLE_CALLBACK_PATH,
        grant_type: 'authorization_code',
        code_verifier: flow.verifier,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return fail();
    idToken = ((await res.json()) as { id_token?: string }).id_token;
  } catch {
    return fail();
  }
  if (!idToken) return fail();

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token: idToken, nonce: flow.nonce });
  if (error) return fail();
  return NextResponse.redirect(new URL(safeNextPath(flow.next), origin));
}
