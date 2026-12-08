import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  CHART_CATEGORIES,
  CHART_COUNTRIES,
  CHART_NAMES,
  CHART_TYPES,
  STORE_NAMES,
  chartCategoryFromSlug,
  chartCountryFromSlug,
  chartPath,
  chartTypeFromSlug,
  countryFlag,
  countryName,
  storeFromSlug,
  storeUrl,
} from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ChartList, climbers } from '@/components/chart-list';
import { AppIcon } from '@/components/app-icon';
import { Delta } from '@/components/icons';
import { getChart } from '@/lib/top-charts';
import { siteUrl } from '@/lib/site';
import { SiteFooter } from '@/components/site-footer';

// Cached HTML (ISR). Charts are collected ~3×/day; 12h keeps KV writes low.
export const revalidate = 43200;
export function generateStaticParams() {
  return []; // rendered on first visit, then served from the cache
}

type Params = Promise<{ store: string; country: string; category: string; chart: string }>;

function resolve(p: Awaited<Params>) {
  const platform = storeFromSlug(p.store);
  const country = chartCountryFromSlug(p.country);
  const category = chartCategoryFromSlug(p.category);
  const chart = chartTypeFromSlug(p.chart);
  if (!platform || !country || !category || !chart) return null;
  return { platform, country, category, chart };
}

const fmtDate = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function headline(sel: NonNullable<ReturnType<typeof resolve>>) {
  const what = sel.category.id === 'all' ? 'Apps' : sel.category.label;
  return `${CHART_NAMES[sel.chart]} ${what} on ${STORE_NAMES[sel.platform]} in ${countryName(sel.country)}`;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const sel = resolve(await params);
  if (!sel) return { title: 'Top charts' };
  const title = `${headline(sel)} today`;
  // Charts the store doesn't publish (e.g. some Google Play Top Paid) stay out of the index.
  const data = await getChart({ platform: sel.platform, country: sel.country, category: sel.category, chart: sel.chart, all: true });
  return {
    ...(data.items.length === 0 ? { robots: { index: false, follow: true } } : {}),
    title,
    description: `Today's ${CHART_NAMES[sel.chart].toLowerCase()} ${sel.category.label.toLowerCase()} ranking on the ${STORE_NAMES[sel.platform]} in ${countryName(sel.country)}: all 100 positions, daily movers and new entries. Updated every day.`,
    alternates: { canonical: chartPath(sel.platform, sel.country, sel.category.id, sel.chart) },
    openGraph: { title, url: chartPath(sel.platform, sel.country, sel.category.id, sel.chart) },
  };
}

export default async function ChartPage({ params }: { params: Params }) {
  const sel = resolve(await params);
  if (!sel) notFound();
  const data = await getChart({ platform: sel.platform, country: sel.country, category: sel.category, chart: sel.chart, all: true });
  const top = climbers(data.items, data.previous);
  const path = chartPath(sel.platform, sel.country, sel.category.id, sel.chart);
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: headline(sel),
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    numberOfItems: data.items.length,
    itemListElement: data.items.slice(0, 100).map((a, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': 'SoftwareApplication', name: a.name, url: storeUrl(sel.platform, a.id, sel.country), applicationCategory: sel.category.label },
    })),
    url: `${siteUrl()}${path}`,
  };

  return (
    <>
      <SiteHeader active="charts" />
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-6 py-10">
        <Breadcrumbs
          items={[
            { name: 'Top charts', href: '/top-charts' },
            { name: `${STORE_NAMES[sel.platform]} · ${countryName(sel.country)}`, href: chartPath(sel.platform, sel.country) },
            { name: `${sel.category.label} · ${CHART_NAMES[sel.chart]}`, href: path },
          ]}
        />
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          {CHART_NAMES[sel.chart]} {sel.category.id === 'all' ? 'Apps' : sel.category.label}{' '}
          <span className="block text-xl font-normal text-muted sm:text-2xl">
            {STORE_NAMES[sel.platform]} · {countryFlag(sel.country)} {countryName(sel.country)}
          </span>
        </h1>
        <p className="mt-3 text-sm text-faint">
          {data.checkedOn ? `Updated ${fmtDate(data.checkedOn)} · arrows compare with the previous day` : 'Collected once a day'}
        </p>

        <nav aria-label="Chart type" className="mt-6 flex flex-wrap gap-2">
          {CHART_TYPES.map((c) => (
            <Link
              key={c.id}
              href={chartPath(sel.platform, sel.country, sel.category.id, c.id)}
              aria-current={c.id === sel.chart ? 'page' : undefined}
              className={`rounded-full border px-3 py-1 text-sm ${c.id === sel.chart ? 'border-accent bg-accent/15 text-text' : 'border-border text-muted hover:text-text'}`}
            >
              {c.label}
            </Link>
          ))}
          <Link
            href={chartPath(sel.platform === 'ios' ? 'android' : 'ios', sel.country, sel.category.id, sel.chart)}
            className="rounded-full border border-border px-3 py-1 text-sm text-muted hover:text-text"
          >
            Same chart on {STORE_NAMES[sel.platform === 'ios' ? 'android' : 'ios']} →
          </Link>
        </nav>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section aria-label="Ranking">
            {data.items.length === 0 ? (
              <div className="card p-12 text-center text-muted">
                {sel.platform === 'android' && sel.chart === 'paid'
                  ? 'Google Play does not publish a Top Paid chart for this category and country.'
                  : 'No data for this chart yet. Charts are collected once a day.'}
              </div>
            ) : (
              <ChartList items={data.items} previous={data.previous} platform={sel.platform} country={sel.country} columns={false} />
            )}
          </section>

          <aside className="space-y-6">
            {top.length > 0 && (
              <section className="card p-5" aria-labelledby="climbers">
                <h2 id="climbers" className="font-semibold">
                  Biggest climbers today
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {top.map(({ app, position, m }) => (
                    <li key={app.id} className="flex items-center gap-3 text-sm">
                      <AppIcon src={app.icon} name={app.name} size={28} />
                      <span className="min-w-0 flex-1 truncate">{app.name}</span>
                      <span className="text-xs text-faint tabular-nums">#{position}</span>
                      {m.kind === 'up' ? <Delta up by={m.by} className="text-xs" /> : <span className="text-[10px] font-semibold text-accent-text">NEW</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="card p-5" aria-labelledby="cats">
              <h2 id="cats" className="font-semibold">
                Other categories
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {CHART_CATEGORIES.filter((c) => c.id !== sel.category.id).map((c) => (
                  <li key={c.id}>
                    <Link href={chartPath(sel.platform, sel.country, c.id, sel.chart)} className="block rounded-full border border-border px-2.5 py-1 text-xs text-muted hover:text-text">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card p-5" aria-labelledby="countries">
              <h2 id="countries" className="font-semibold">
                Other countries
              </h2>
              <ul className="mt-3 grid grid-cols-2 gap-1.5 text-sm">
                {CHART_COUNTRIES.filter((c) => c !== sel.country).map((c) => (
                  <li key={c}>
                    <Link href={chartPath(sel.platform, c, sel.category.id, sel.chart)} className="text-muted hover:text-text">
                      {countryFlag(c)} {countryName(c)}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card border-accent/40 p-5">
              <h2 className="font-semibold">Is your app on this list?</h2>
              <p className="mt-1.5 text-sm text-secondary">Track its keyword rankings and competitors every day — free during the beta.</p>
              <Link href="/login" className="btn-primary mt-4 w-full">
                Track your app — free
              </Link>
            </section>
          </aside>
        </div>
        {data.items.length > 0 && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList).replace(/</g, '\\u003c') }} />
        )}
      </main>
      <SiteFooter />
    </>
  );
}
