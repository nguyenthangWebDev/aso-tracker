'use server';

import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { safeNextPath } from '@/lib/redirect';
import { fail, success, type ActionState } from '@/lib/action-state';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function origin(): Promise<string> {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, '');
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

export async function sendMagicLink(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) return fail('Please enter a valid email address.');
  if (formData.get('consent') !== 'on') {
    return fail('Please accept the Terms of Service and Privacy Policy to continue.');
  }
  const next = safeNextPath(String(formData.get('next') ?? ''));

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${await origin()}/auth/callback?next=${encodeURIComponent(next)}`,
      shouldCreateUser: true,
    },
  });
  if (error) {
    if (error.status === 429) {
      return fail(
        process.env.NEXT_PUBLIC_AUTH_GOOGLE === '1'
          ? 'We are sending a lot of sign-in emails right now. Please try again later, or continue with Google.'
          : 'We are sending a lot of sign-in emails right now. Please try again in a little while.',
      );
    }
    return fail('Could not send the sign-in link. Please try again.');
  }
  return success(`Check your inbox — we sent a sign-in link to ${email}. Open it in this browser.`);
}

/** Google OAuth (PKCE): Supabase redirects back to /auth/callback?code=… */
export async function signInWithGoogle(formData: FormData): Promise<void> {
  const next = safeNextPath(String(formData.get('next') ?? ''));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${await origin()}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect('/login?error=google');
  redirect(data.url);
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}
