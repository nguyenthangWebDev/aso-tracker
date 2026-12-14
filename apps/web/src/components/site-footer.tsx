import Link from 'next/link';
import { lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { CHART_COUNTRIES, chartPath } from '@aso/shared';
import { Wordmark } from './wordmark';
import { countryLabel } from '@/views/charts-i18n';
import { LOCALE_CHART_COUNTRIES } from '@/lib/seo-index';

/** Countries whose main chart pages this language links to (only indexable ones; zh links the English US charts). */
function footerChartLinks(lang: Locale): Array<{ href: string; country: string; platform: 'ios' | 'android' }> {
  const allowed = LOCALE_CHART_COUNTRIES[lang];
  const countries = allowed === 'all' ? CHART_COUNTRIES : allowed.length > 0 ? allowed : ['us'];
  const linkLang: Locale = allowed === 'all' || allowed.length > 0 ? lang : 'en';
  return (['ios', 'android'] as const).flatMap((platform) =>
    countries.map((country) => ({ href: lp(linkLang, chartPath(platform, country, 'all', 'free')), country, platform })),
  );
}

export function SiteFooter({ lang = 'en' }: { lang?: Locale }) {
  const m = getMessages(lang).common;
  const t = m.footer;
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
          <Link href={lp(lang, '/rising-apps')} className="hover:text-text">{t.rising}</Link>
          <Link href={lp(lang, '/rising-apps/app-store')} className="hover:text-text">{t.rising} · App Store</Link>
          <Link href="/guides" hrefLang="en" className="hover:text-text">{t.guides}</Link>
          <Link href="/compare" hrefLang="en" className="hover:text-text">{t.compare}</Link>
          <Link href="/privacy" className="hover:text-text">{t.privacy}</Link>
          <Link href="/terms" className="hover:text-text">{t.terms}</Link>
        </nav>
      </div>
      {/* Plain <a href> links so crawlers reach the main chart pages from every page. */}
      <nav aria-label={t.popularCharts} className="mx-auto mt-6 max-w-6xl px-6 text-xs">
        <h2 className="font-medium text-muted">{t.popularCharts}</h2>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
          {footerChartLinks(lang).map((c) => (
            <li key={c.href}>
              <Link href={c.href} prefetch={false} className="hover:text-text">
                {m.stores[c.platform]} · {countryLabel(lang, c.country)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
