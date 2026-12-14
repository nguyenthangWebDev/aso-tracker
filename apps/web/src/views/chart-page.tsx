import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { socialMetadata } from './page-metadata';
import {
  CHART_CATEGORIES,
  CHART_COUNTRIES,
  CHART_TYPES,
  chartCategoryFromSlug,
  chartCountryFromSlug,
  chartPath,
  chartTypeFromSlug,
  countryFlag,
  storeFromSlug,
  storeUrl,
} from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { StoreSwitch } from '@/components/store-switch';
import { ChartList, climbers } from '@/components/chart-list';
import { ChartFilter } from '@/components/chart-filter';
import { AppIcon } from '@/components/app-icon';
import { Delta } from '@/components/icons';
import { getChart } from '@/lib/top-charts';
import { appsWithPage } from '@/lib/play-apps';
import { chartInsights, type ChartInsights } from '@/lib/chart-insights';
import { siteUrl } from '@/lib/site';
import { NOINDEX_FOLLOW, chartIndexable, indexedAlternates } from '@/lib/seo-index';
import { INTL_LOCALE, fmt, localDate, lp, type Locale } from '@/i18n/config';
import { getMessages, type Messages } from '@/i18n/messages';
import { categoryLabel, countryLabel } from './charts-i18n';

export type ChartPageParams = { store: string; country: string; category: string; chart: string };

function resolve(p: ChartPageParams) {
  const platform = storeFromSlug(p.store);
  const country = chartCountryFromSlug(p.country);
  const category = chartCategoryFromSlug(p.category);
  const chart = chartTypeFromSlug(p.chart);
  if (!platform || !country || !category || !chart) return null;
  return { platform, country, category, chart };
}
type Sel = NonNullable<ReturnType<typeof resolve>>;

/** "Apps" for the All apps category, otherwise the category name. */
function what(m: Messages, sel: Sel) {
  return sel.category.id === 'all' ? m.charts.chart.allApps : categoryLabel(m, sel.category.id);
}

/** Data-driven "Today at a glance" sentences: gives every chart page its own text. */
function glanceSentences(m: Messages, g: ChartInsights): string[] {
  const t = m.charts.chart.glance;
  const out: string[] = [];
  const [first, second, third] = g.leaders;
  if (first && second && third) out.push(fmt(t.leaders, { first, second, third }));
  else if (first) out.push(fmt(t.leader, { first }));
  if (g.newEntries !== null) {
    const dropped = String(g.dropped ?? 0);
    out.push(
      g.newEntries === 0 ? t.newNone : g.newEntries === 1 ? fmt(t.newOne, { dropped }) : fmt(t.newMany, { count: String(g.newEntries), dropped }),
    );
  }
  if (g.climber) out.push(fmt(t.climber, { name: g.climber.name, by: String(g.climber.by), position: String(g.climber.position) }));
  if (g.faller) out.push(fmt(t.faller, { name: g.faller.name, by: String(g.faller.by), position: String(g.faller.position) }));
  if (g.topDeveloper) out.push(fmt(t.developer, { developer: g.topDeveloper.name, count: String(g.topDeveloper.count) }));
  return out;
}

function headline(lang: Locale, m: Messages, sel: Sel) {
  return fmt(m.charts.chart.headline, {
    chart: m.common.charts[sel.chart],
    what: what(m, sel),
    store: m.common.stores[sel.platform],
    country: countryLabel(lang, sel.country),
  });
}

export async function chartPageMetadata(lang: Locale, p: ChartPageParams): Promise<Metadata> {
  const m = getMessages(lang);
  const sel = resolve(p);
  if (!sel) return { title: m.charts.fallbackTitle };
  const t = m.charts.chart;
  const title = fmt(t.metaTitle, { headline: headline(lang, m, sel) });
  const path = chartPath(sel.platform, sel.country, sel.category.id, sel.chart);
  const lower = (s: string) => s.toLocaleLowerCase(INTL_LOCALE[lang]);
  // Charts the store doesn't publish (e.g. some Google Play Top Paid) stay out of the index.
  const data = await getChart({ platform: sel.platform, country: sel.country, category: sel.category, chart: sel.chart, all: true });
  return {
    // Thin, rare or duplicate-language charts stay out of the index (see lib/seo-index.ts).
    ...(chartIndexable(lang, sel.country, sel.category.id, sel.chart, data.items.length) ? {} : { robots: NOINDEX_FOLLOW }),
    title,
    description: fmt(t.metaDescription, {
      chart: lower(m.common.charts[sel.chart]),
      category: lower(categoryLabel(m, sel.category.id)),
      store: m.common.stores[sel.platform],
      country: countryLabel(lang, sel.country),
    }),
    alternates: {
      canonical: lp(lang, path),
      languages: indexedAlternates(path, (l) => chartIndexable(l, sel.country, sel.category.id, sel.chart, data.items.length)),
    },
    ...socialMetadata(lang, lp(lang, path), title),
  };
}

/** /top-charts/<store>/<country>/<category>/<chart> — full top 100. */
export async function ChartPage({ lang, params }: { lang: Locale; params: ChartPageParams }) {
  const sel = resolve(params);
  if (!sel) notFound();
  const m = getMessages(lang);
  const t = m.charts.chart;
  const data = await getChart({ platform: sel.platform, country: sel.country, category: sel.category, chart: sel.chart, all: true });
  const pages = await appsWithPage(sel.platform, data.items.map((a) => a.id));
  const top = climbers(data.items, data.previous);
  const glance = glanceSentences(m, chartInsights(data.items, data.previous));
  const path = lp(lang, chartPath(sel.platform, sel.country, sel.category.id, sel.chart));
  const store = m.common.stores[sel.platform];
  const countryName = countryLabel(lang, sel.country);
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: headline(lang, m, sel),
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
      <SiteHeader active="charts" lang={lang} />
      <main id="main" tabIndex={-1} className="page">
        <Breadcrumbs
          label={m.common.breadcrumb}
          items={[
            { name: m.common.nav.topCharts, href: lp(lang, '/top-charts') },
            { name: `${store} · ${countryName}`, href: lp(lang, chartPath(sel.platform, sel.country)) },
            { name: `${categoryLabel(m, sel.category.id)} · ${m.common.charts[sel.chart]}`, href: path },
          ]}
        />
        <h1 className="mt-4 page-title">
          {fmt(t.title, { chart: m.common.charts[sel.chart], what: what(m, sel) })}{' '}
          <span className="block text-xl font-normal text-muted sm:text-2xl">
            {store} · {countryFlag(sel.country)} {countryName}
          </span>
        </h1>
        <p className="mt-3 text-sm text-faint">
          {data.checkedOn ? fmt(t.updated, { date: localDate(lang, data.checkedOn, 'long') }) : t.collectedDaily}
        </p>

        {glance.length > 0 && (
          <section aria-labelledby="glance" className="mt-5 max-w-3xl">
            <h2 id="glance" className="text-sm font-semibold uppercase tracking-wide text-faint">
              {t.glance.title}
            </h2>
            <p className="mt-1.5 text-secondary">{glance.join(lang === 'zh' || lang === 'ja' ? '' : ' ')}</p>
          </section>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <StoreSwitch
            current={sel.platform}
            hrefs={{
              ios: lp(lang, chartPath('ios', sel.country, sel.category.id, sel.chart)),
              android: lp(lang, chartPath('android', sel.country, sel.category.id, sel.chart)),
            }}
            labels={m.common.stores}
            label={m.charts.storeNav}
          />
          <nav aria-label={t.chartTypeNav} className="flex flex-wrap gap-2">
            {CHART_TYPES.map((c) => (
              <Link
                key={c.id}
                href={lp(lang, chartPath(sel.platform, sel.country, sel.category.id, c.id))}
                aria-current={c.id === sel.chart ? 'page' : undefined}
                className={`rounded-full border px-3 py-1 text-sm ${c.id === sel.chart ? 'border-accent bg-accent/15 text-text' : 'border-border text-muted hover:text-text'}`}
              >
                {m.common.charts[c.id]}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section aria-label={t.ranking}>
            {data.items.length === 0 ? (
              <div className="card p-12 text-center text-muted">{sel.platform === 'android' && sel.chart === 'paid' ? t.noPaid : t.noData}</div>
            ) : (
              <>
                <ChartFilter listId="chart-list" labels={t.filter} />
                <ChartList id="chart-list" items={data.items} previous={data.previous} platform={sel.platform} country={sel.country} columns={false} lang={lang} pages={pages} />
              </>
            )}
          </section>

          <aside className="space-y-6">
            {top.length > 0 && (
              <section className="card p-5" aria-labelledby="climbers">
                <h2 id="climbers" className="font-semibold">
                  {t.climbers}
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {top.map(({ app, position, m: mv }) => (
                    <li key={app.id} className="flex items-center gap-3 text-sm">
                      <AppIcon src={app.icon} name={app.name} size={28} />
                      <span className="min-w-0 flex-1 truncate">{app.name}</span>
                      <span className="text-xs text-faint tabular-nums">#{position}</span>
                      {mv.kind === 'up' ? (
                        <Delta up by={mv.by} className="text-xs" />
                      ) : (
                        <span className="text-[10px] font-semibold text-accent-text">{m.charts.list.new}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="card p-5" aria-labelledby="cats">
              <h2 id="cats" className="font-semibold">
                {t.otherCategories}
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {CHART_CATEGORIES.filter((c) => c.id !== sel.category.id).map((c) => (
                  <li key={c.id}>
                    <Link
                      href={lp(lang, chartPath(sel.platform, sel.country, c.id, sel.chart))}
                      className="block rounded-full border border-border px-2.5 py-1 text-xs text-muted hover:text-text"
                    >
                      {categoryLabel(m, c.id)}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card p-5" aria-labelledby="countries">
              <h2 id="countries" className="font-semibold">
                {t.otherCountries}
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {CHART_COUNTRIES.filter((c) => c !== sel.country).map((c) => (
                  <li key={c}>
                    <Link href={lp(lang, chartPath(sel.platform, c, sel.category.id, sel.chart))} className="block rounded-full border border-border px-2.5 py-1 text-xs text-muted hover:text-text">
                      {countryFlag(c)} {countryLabel(lang, c)}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card border-accent/40 p-5">
              <h2 className="font-semibold">{t.ctaTitle}</h2>
              <p className="mt-1.5 text-sm text-secondary">{t.ctaBody}</p>
              <Link href="/login" className="btn-primary mt-4 w-full">
                {t.ctaButton}
              </Link>
              <Link href={lp(lang, '/pricing')} className="mt-3 block text-center text-sm text-accent-text underline underline-offset-2">
                {getMessages(lang).rising.common.ctaPricing}
              </Link>
            </section>
          </aside>
        </div>
        {data.items.length > 0 && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList).replace(/</g, '\\u003c') }} />
        )}
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
