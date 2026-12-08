'use server';

import { redirect } from 'next/navigation';
import { cookies, headers } from 'next/headers';
import { GOOGLE_COOKIE, authorizeUrl, encodeFlow, googleConfig, newFlow } from '@/lib/google-oauth';
import { createClient } from '@/lib/supabase/server';
import { safeNextPath } from '@/lib/redirect';
import { fail, success, type ActionState } from '@/lib/action-state';
import { fmt } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { cookieLocale } from '@/i18n/server';
import { PASSWORD_MAX, normalizeEmail } from '@/lib/password';

/** Turnstile token from the form; Supabase verifies it when CAPTCHA protection is on. */
function captcha(formData: FormData): string | undefined {
  const v = formData.get('cf-turnstile-response');
  return typeof v === 'string' && v ? v.slice(0, 4096) : undefined;
}
const CAPTCHA_ON = !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const isCaptchaError = (e: { code?: string; message?: string }) =>
  e.code === 'captcha_failed' || /captcha/i.test(e.message ?? '');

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
  const t = getMessages(await cookieLocale()).app.actions;
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) return fail(t.invalidEmail);
  if (formData.get('consent') !== 'on') {
    return fail(t.consentRequired);
  }
  const next = safeNextPath(String(formData.get('next') ?? ''));
  const captchaToken = captcha(formData);
  if (CAPTCHA_ON && !captchaToken) return fail(getMessages(await cookieLocale()).auth.captcha);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${await origin()}/auth/callback?next=${encodeURIComponent(next)}`,
      shouldCreateUser: true,
      captchaToken,
    },
  });
  if (error) {
    if (isCaptchaError(error)) return fail(getMessages(await cookieLocale()).auth.captcha);
    if (error.status === 429) {
      return fail(
        process.env.NEXT_PUBLIC_AUTH_GOOGLE === '1' ? t.rateLimitedGoogle : t.rateLimited,
      );
    }
    return fail(t.sendFailed);
  }
  return success(fmt(t.linkSent, { email }));
}

/** Google sign-in: own-domain flow when GOOGLE_CLIENT_SECRET is set, else Supabase-hosted OAuth (PKCE) → /auth/callback. */
export async function signInWithGoogle(formData: FormData): Promise<void> {
  const next = safeNextPath(String(formData.get('next') ?? ''));
  const cfg = googleConfig();
  if (cfg) {
    // Own-domain flow: Google shows appranktracker.com on its consent screen.
    const flow = newFlow(next);
    (await cookies()).set(GOOGLE_COOKIE, encodeFlow(flow), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/auth/google',
      maxAge: 600,
    });
    redirect(await authorizeUrl(cfg, await origin(), flow));
  }
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${await origin()}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect('/login?error=google');
  redirect(data.url);
}

/** Email + password sign-in. Generic error: never reveal whether an account exists. */
export async function signInWithPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const t = getMessages(await cookieLocale()).auth;
  const email = normalizeEmail(formData.get('email'));
  const password = String(formData.get('password') ?? '');
  if (!email || password.length === 0 || password.length > PASSWORD_MAX) return fail(t.wrongCredentials);
  const captchaToken = captcha(formData);
  if (CAPTCHA_ON && !captchaToken) return fail(t.captcha);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });
  if (error && isCaptchaError(error)) return fail(t.captcha);
  if (error) return fail(error.status === 429 ? t.tooManyAttempts : t.wrongCredentials);
  redirect(safeNextPath(String(formData.get('next') ?? '')));
}

/** "Forgot password": email a recovery link that lands on /account/password. */
export async function sendPasswordReset(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const msgs = getMessages(await cookieLocale());
  const email = normalizeEmail(formData.get('email'));
  if (!email) return fail(msgs.app.actions.invalidEmail);
  const captchaToken = captcha(formData);
  if (CAPTCHA_ON && !captchaToken) return fail(msgs.auth.captcha);
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    captchaToken,
    redirectTo: `${await origin()}/auth/callback?next=${encodeURIComponent('/account/password')}`,
  });
  if (error && isCaptchaError(error)) return fail(msgs.auth.captcha);
  if (error?.status === 429) return fail(msgs.auth.tooManyAttempts);
  // Same answer whether or not the account exists.
  return success(fmt(msgs.auth.resetSent, { email }));
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}
