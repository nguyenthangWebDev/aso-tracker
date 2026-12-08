import Link from 'next/link';
import { BETA } from '@aso/shared';
import { SITE_NAME } from '@/lib/site';
import { lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { Logo } from './logo';

export function SiteFooter({ lang = 'en' }: { lang?: Locale }) {
  const t = getMessages(lang).common.footer;
  return (
    <footer className="border-t border-border py-8 text-sm text-faint">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6">
        <Link href={lp(lang, '/')} className="flex items-center gap-2">
          <Logo className="h-5 w-5" /> {SITE_NAME}
        </Link>
        <nav aria-label={t.label} className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href={lp(lang, '/ideas')} className="hover:text-text">{t.ideas}</Link>
          <Link href={lp(lang, '/top-charts')} className="hover:text-text">{t.topCharts}</Link>
          <Link href={lp(lang, '/#pricing')} className="hover:text-text">{BETA ? t.freeBeta : t.pricing}</Link>
          <Link href="/privacy" className="hover:text-text">{t.privacy}</Link>
          <Link href="/terms" className="hover:text-text">{t.terms}</Link>
        </nav>
      </div>
    </footer>
  );
}
