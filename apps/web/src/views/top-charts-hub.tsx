import Link from 'next/link';
import type { Metadata } from 'next';
import { socialMetadata } from './page-metadata';
import { CHART_CATEGORIES, CHART_COUNTRIES, chartPath, countryFlag, getChartCategory } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { SignupCta } from '@/components/signup-cta';
import { ChartList } from '@/components/chart-list';
import { getChart } from '@/lib/top-charts';
import { appsWithPage } from '@/lib/play-apps';
import { fmt, languageAlternates, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { countryLabel } from './charts-i18n';

const PATH = '/top-charts';

export function topChartsHubMetadata(lang: Locale): Metadata {
  const t = getMessages(lang).charts.hub;
  const title = t.metaTitle;
  return {
    title,
    description: fmt(t.metaDescription, { countries: CHART_COUNTRIES.length, categories: CHART_CATEGORIES.length }),
    alternates: { canonical: lp(lang, PATH), languages: languageAlternates(PATH) },
    ...socialMetadata(lang, lp(lang, PATH), title),
  };
}

/** /top-charts — 8 countries × 2 stores + top 10 Free US per store. */
export async function TopChartsHub({ lang }: { lang: Locale }) {
  const m = getMessages(lang);
  const t = m.charts.hub;
  const [ios, android] = await Promise.all([
    getChart({ platform: 'ios', country: 'us', category: getChartCategory('all'), chart: 'free', all: false }),
    getChart({ platform: 'android', country: 'us', category: getChartCategory('all'), chart: 'free', all: false }),
  ]);
  const [iosPages, androidPages] = await Promise.all([
    appsWithPage('ios', ios.items.slice(0, 10).map((a) => a.id)),
    appsWithPage('android', android.items.slice(0, 10).map((a) => a.id)),
  ]);
  return (
    <>
      <SiteHeader active="charts" lang={lang} />
      <main id="main" tabIndex={-1} className="page">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="mt-2 page-title max-w-3xl">{t.title}</h1>
        <p className="lead mt-3">
          {fmt(t.intro, { countries: CHART_COUNTRIES.length, categories: CHART_CATEGORIES.length })}
        </p>

        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 lg:grid-cols-2">
          {([
            ['ios', ios],
            ['android', android],
          ] as const).map(([platform, data]) => (
            <section key={platform} aria-labelledby={`h-${platform}`} className="min-w-0">
              <h2 id={`h-${platform}`} className="section-title">
                {m.common.stores[platform]}
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
                {CHART_COUNTRIES.map((c) => (
                  <li key={c}>
                    <Link href={lp(lang, chartPath(platform, c))} className="lift card flex min-h-12 min-w-0 items-center gap-2.5 px-3 py-2.5 text-sm hover:border-border-strong">
                      <span className="text-xl" aria-hidden="true">
                        {countryFlag(c)}
                      </span>
                      <span className="min-w-0 truncate font-medium">{countryLabel(lang, c)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-semibold">
                  {fmt(t.rightNow, { chart: m.common.charts.free, store: m.common.stores[platform], country: 'US' })}
                </h3>
                <Link href={lp(lang, chartPath(platform, 'us', 'all', 'free'))} className="text-sm text-accent-text hover:underline">
                  {t.fullTop}
                </Link>
              </div>
              <div className="mt-3">
                <ChartList items={data.items.slice(0, 10)} previous={data.previous} platform={platform} country="us" columns={false} lang={lang} pages={platform === 'ios' ? iosPages : androidPages} />
              </div>
            </section>
          ))}
        </div>
        <SignupCta lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
