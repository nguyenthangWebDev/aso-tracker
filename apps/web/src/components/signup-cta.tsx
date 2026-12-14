import Link from 'next/link';
import { lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';

/** Sign-up box for SEO landing pages (charts, rising apps): free sign-up + link to pricing. */
export function SignupCta({ lang, className = 'mt-12' }: { lang: Locale; className?: string }) {
  const t = getMessages(lang).rising.common;
  return (
    <section className={`card border-accent/40 p-6 ${className}`} aria-labelledby="signup-cta-h">
      <h2 id="signup-cta-h" className="text-lg font-semibold">{t.ctaTitle}</h2>
      <p className="mt-1.5 text-sm text-secondary">{t.ctaBody}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href="/login" className="btn-primary">{t.ctaButton}</Link>
        <Link href={lp(lang, '/pricing')} className="text-sm text-accent-text underline underline-offset-2">{t.ctaPricing}</Link>
      </div>
    </section>
  );
}
