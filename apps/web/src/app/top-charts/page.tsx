import Link from 'next/link';
import type { Metadata } from 'next';
import { CHART_CATEGORIES, CHART_COUNTRIES, STORE_NAMES, chartPath, countryFlag, countryName } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { ChartList } from '@/components/chart-list';
import { getChart } from '@/lib/top-charts';
import { getChartCategory } from '@aso/shared';
import { SiteFooter } from '@/components/site-footer';

// Cached HTML (ISR); charts are collected ~3×/day.
export const revalidate = 21600;

export const metadata: Metadata = {
  title: 'App Store & Google Play top charts by country and category',
  description: `Daily Top Free, Top Paid and Top Grossing charts for the App Store and Google Play in ${CHART_COUNTRIES.length} countries and ${CHART_CATEGORIES.length} categories, with day-over-day movers.`,
  alternates: { canonical: '/top-charts' },
};

export default async function TopChartsHub() {
  const [ios, android] = await Promise.all([
    getChart({ platform: 'ios', country: 'us', category: getChartCategory('all'), chart: 'free', all: false }),
    getChart({ platform: 'android', country: 'us', category: getChartCategory('all'), chart: 'free', all: false }),
  ]);
  return (
    <>
      <SiteHeader active="charts" />
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-6 py-12">
        <p className="text-sm font-medium text-accent-text">Top charts</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">App Store & Google Play top charts</h1>
        <p className="mt-4 max-w-2xl text-lg text-secondary">
          Top Free, Paid and Grossing in {CHART_COUNTRIES.length} countries and {CHART_CATEGORIES.length} categories — refreshed daily, with the
          biggest movers highlighted.
        </p>

        {(['ios', 'android'] as const).map((platform) => (
          <section key={platform} className="mt-10" aria-labelledby={`h-${platform}`}>
            <h2 id={`h-${platform}`} className="text-xl font-semibold">
              {STORE_NAMES[platform]}
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:grid-cols-4">
              {CHART_COUNTRIES.map((c) => (
                <li key={c}>
                  <Link href={chartPath(platform, c)} className="lift card flex min-w-0 items-center gap-3 p-4 hover:border-border-strong">
                    <span className="text-2xl" aria-hidden="true">
                      {countryFlag(c)}
                    </span>
                    <span className="min-w-0 truncate font-medium">{countryName(c)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {([
            ['ios', ios],
            ['android', android],
          ] as const).map(([platform, data]) => (
            <section key={platform} aria-labelledby={`now-${platform}`} className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id={`now-${platform}`} className="text-lg font-semibold">
                  Top Free right now · {STORE_NAMES[platform]} US
                </h2>
                <Link href={chartPath(platform, 'us', 'all', 'free')} className="text-sm text-accent-text hover:underline">
                  Full top 100 →
                </Link>
              </div>
              <div className="mt-3">
                <ChartList items={data.items.slice(0, 10)} previous={data.previous} platform={platform} country="us" columns={false} />
              </div>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
