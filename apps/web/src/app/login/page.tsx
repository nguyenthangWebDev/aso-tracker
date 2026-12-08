import Link from 'next/link';
import type { Metadata } from 'next';
import { ActionForm, SubmitButton } from '@/components/forms';
import { Logo } from '@/components/logo';
import { SITE_NAME } from '@/lib/site';
import { sendMagicLink, signInWithGoogle } from './actions';
import { SiteFooter } from '@/components/site-footer';
import { LanguageSwitcher } from '@/components/language-switcher';
import { SetHtmlLang } from '@/components/set-html-lang';
import { HTML_LANG } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { cookieLocale } from '@/i18n/server';
import { rich } from '@/i18n/rich';

const GOOGLE_ENABLED = process.env.NEXT_PUBLIC_AUTH_GOOGLE === '1';

export async function generateMetadata(): Promise<Metadata> {
  const t = getMessages(await cookieLocale()).app.login;
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    robots: { index: false },
  };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next = '/dashboard', error } = await searchParams;
  const locale = await cookieLocale();
  const msgs = getMessages(locale);
  const t = msgs.app.login;
  return (
    <>
      <SetHtmlLang lang={HTML_LANG[locale]} />
      <header className="mx-auto flex w-full max-w-sm justify-end px-6 pt-4">
        <LanguageSwitcher current={locale} label={msgs.common.nav.language} />
      </header>
      <main id="main" tabIndex={-1} className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center px-6 py-16">
        <Link href="/" className="mb-8 flex items-center gap-2 font-semibold">
          <Logo /> {SITE_NAME}
        </Link>
        <h1 className="text-2xl font-semibold">{t.title}</h1>
        <p className="mt-2 text-sm text-muted">{t.subtitle}</p>

        {error && (
          <p className="mt-6 rounded-lg border border-down/40 bg-down/10 p-3 text-sm text-down">
            {error === 'google' ? t.errorGoogle : t.errorLink}
          </p>
        )}

        {GOOGLE_ENABLED && (
          <>
            <form action={signInWithGoogle} className="mt-8">
              <input type="hidden" name="next" value={next} />
              <button type="submit" className="btn-ghost w-full gap-3 bg-white py-2.5 text-[#1f1f1f] hover:bg-white/90">
                <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                  <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                  <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                  <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
                </svg>
                {t.continueGoogle}
              </button>
              <p className="mt-2 text-center text-xs text-faint">
                {rich(t.googleAgree, {
                  terms: <Link href="/terms" className="underline">{t.terms}</Link>,
                  privacy: <Link href="/privacy" className="underline">{t.privacyPolicy}</Link>,
                })}
              </p>
            </form>
            <div className="my-6 flex items-center gap-3 text-xs text-faint">
              <span className="h-px flex-1 bg-border" /> {t.orEmail} <span className="h-px flex-1 bg-border" />
            </div>
          </>
        )}

        <ActionForm action={sendMagicLink} upgradeLabel={msgs.app.forms.upgradeToPro} className={`${GOOGLE_ENABLED ? '' : 'mt-8 '}space-y-4`} resetOnSuccess={false}>
          <input type="hidden" name="next" value={next} />
          <div>
            <label htmlFor="email" className="label">{t.email}</label>
            <input id="email" name="email" type="email" required autoComplete="email" placeholder={t.emailPlaceholder} className="input" />
          </div>
          <label className="flex items-start gap-2 text-sm text-muted">
            <input type="checkbox" name="consent" required className="mt-0.5 h-5 w-5 shrink-0 accent-[#2563eb]" />
            <span>
              {rich(t.consent, {
                terms: <Link href="/terms" className="text-text underline underline-offset-2" target="_blank">{t.termsOfService}</Link>,
                privacy: <Link href="/privacy" className="text-text underline underline-offset-2" target="_blank">{t.privacyPolicy}</Link>,
              })}
            </span>
          </label>
          <SubmitButton className="btn-primary w-full" pendingText={t.sending}>{t.submit}</SubmitButton>
        </ActionForm>
      </main>
      <SiteFooter lang={locale} />
    </>
  );
}
