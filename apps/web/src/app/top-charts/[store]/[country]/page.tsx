import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  CHART_CATEGORIES,
  CHART_COUNTRIES,
  CHART_NAMES,
  CHART_TYPES,
  STORE_NAMES,
  chartCountryFromSlug,
  chartPath,
  countryFlag,
  countryName,
  storeFromSlug,
} from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { AppIcon } from '@/components/app-icon';
import { getCountryCharts } from '@/lib/top-charts';
import { SiteFooter } from '@/components/site-footer';

type Params = Promise<{ store: string; country: string }>;

// Cached HTML (ISR); charts are collected ~3×/day.
export const revalidate = 21600;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await params;
  const platform = storeFromSlug(p.store);
  const country = chartCountryFromSlug(p.country);
  if (!platform || !country) return { title: 'Top charts' };
  const title = `${STORE_NAMES[platform]} top charts in ${countryName(country)} — every category`;
  return {
    title,
    description: `Today's Top Free, Top Paid and Top Grossing ${STORE_NAMES[platform]} charts in ${countryName(country)} for ${CHART_CATEGORIES.length} categories, with daily movers.`,
    alternates: { canonical: chartPath(platform, country) },
    openGraph: { title, url: chartPath(platform, country) },
  };
}

export default async function CountryChartsPage({ params }: { params: Params }) {
  const p = await params;
  const platform = storeFromSlug(p.store);
  const country = chartCountryFromSlug(p.country);
  if (!platform || !country) notFound();
  const charts = await getCountryCharts(platform, country);
  const byKey = new Map(charts.map((c) => [`${c.category}|${c.chart}`, c]));
  const other = platform === 'ios' ? 'android' : 'ios';

  return (
    <>
      <SiteHeader active="charts" />
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-6 py-10">
        <Breadcrumbs
          items={[
            { name: 'Top charts', href: '/top-charts' },
            { name: `${STORE_NAMES[platform]} · ${countryName(country)}`, href: chartPath(platform, country) },
          ]}
        />
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          {STORE_NAMES[platform]} top charts <span className="text-muted">· {countryFlag(country)} {countryName(country)}</span>
        </h1>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <Link href={chartPath(other, country)} className="rounded-full border border-border px-3 py-1 text-muted hover:text-text">
            {STORE_NAMES[other]} in {countryName(country)} →
          </Link>
          {CHART_COUNTRIES.filter((c) => c !== country).map((c) => (
            <Link key={c} href={chartPath(platform, c)} className="rounded-full border border-border px-3 py-1 text-muted hover:text-text">
              {countryFlag(c)} {countryName(c)}
            </Link>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CHART_CATEGORIES.map((cat) => {
            const free = byKey.get(`${cat.id}|free`);
            return (
              <section key={cat.id} className="card flex min-w-0 flex-col p-5" aria-labelledby={`cat-${cat.id}`}>
                <h2 id={`cat-${cat.id}`} className="font-semibold">
                  <Link href={chartPath(platform, country, cat.id, 'free')} className="hover:text-accent-text">
                    {cat.label}
                  </Link>
                </h2>
                <ol className="mt-3 flex-1 space-y-2">
                  {(free?.items ?? []).slice(0, 3).map((a, i) => (
                    <li key={a.id} className="flex min-w-0 items-center gap-2.5 text-sm">
                      <span className="w-4 text-right text-xs text-faint tabular-nums">{i + 1}</span>
                      <AppIcon src={a.icon} name={a.name} size={24} />
                      <span className="min-w-0 truncate">{a.name}</span>
                    </li>
                  ))}
                  {!free && <li className="text-sm text-faint">No data yet</li>}
                </ol>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                  {CHART_TYPES.map((c) =>
                    byKey.has(`${cat.id}|${c.id}`) ? (
                      <Link key={c.id} href={chartPath(platform, country, cat.id, c.id)} className="text-xs font-medium text-accent-text hover:underline">
                        {CHART_NAMES[c.id]}
                      </Link>
                    ) : null,
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
