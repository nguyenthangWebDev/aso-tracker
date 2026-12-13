import Link from 'next/link';
import { lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { Wordmark } from './wordmark';

export function SiteFooter({ lang = 'en' }: { lang?: Locale }) {
  const t = getMessages(lang).common.footer;
  return (
    <footer className="border-t border-border py-8 text-sm text-faint">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6">
        <Link href={lp(lang, '/')} className="flex items-center gap-2">
          <Wordmark logoClassName="h-5 w-5" />
        </Link>
        <nav aria-label={t.label} className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href={lp(lang, '/keyword-rank-checker')} className="hover:text-text">{t.rankChecker}</Link>
          <Link href={lp(lang, '/ideas')} className="hover:text-text">{t.ideas}</Link>
          <Link href={lp(lang, '/top-charts')} className="hover:text-text">{t.topCharts}</Link>
          <Link href={lp(lang, '/pricing')} className="hover:text-text">{t.pricing}</Link>
          <Link href={lp(lang, '/help')} className="hover:text-text">{t.help}</Link>
          <Link href="/rising-apps" hrefLang="en" className="hover:text-text">{t.rising}</Link>
          <Link href="/guides" hrefLang="en" className="hover:text-text">{t.guides}</Link>
          <Link href="/compare" hrefLang="en" className="hover:text-text">{t.compare}</Link>
          <Link href="/privacy" className="hover:text-text">{t.privacy}</Link>
          <Link href="/terms" className="hover:text-text">{t.terms}</Link>
        </nav>
      </div>
    </footer>
  );
}
