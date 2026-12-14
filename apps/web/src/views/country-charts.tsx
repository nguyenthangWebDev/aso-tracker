import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { socialMetadata } from './page-metadata';
import { CHART_CATEGORIES, CHART_COUNTRIES, CHART_TYPES, chartCountryFromSlug, chartPath, countryFlag, storeFromSlug } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { StoreSwitch } from '@/components/store-switch';
import { SignupCta } from '@/components/signup-cta';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { AppIcon } from '@/components/app-icon';
import { getCountryCharts } from '@/lib/top-charts';
import { NOINDEX_FOLLOW, chartCountryIndexable, indexedAlternates } from '@/lib/seo-index';
import { fmt, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { categoryLabel, countryLabel } from './charts-i18n';

export type CountryChartsParams = { store: string; country: string };

function resolve(p: CountryChartsParams) {
  const platform = storeFromSlug(p.store);
  const country = chartCountryFromSlug(p.country);
  if (!platform || !country) return null;
  return { platform, country };
}

export function countryChartsMetadata(lang: Locale, p: CountryChartsParams): Metadata {
  const m = getMessages(lang);
  const sel = resolve(p);
  if (!sel) return { title: m.charts.fallbackTitle };
  const { platform, country } = sel;
  const vars = { store: m.common.stores[platform], country: countryLabel(lang, country), categories: CHART_CATEGORIES.length };
  const title = fmt(m.charts.country.metaTitle, vars);
  const path = chartPath(platform, country);
  return {
    title,
    description: fmt(m.charts.country.metaDescription, vars),
    ...(chartCountryIndexable(lang, country) ? {} : { robots: NOINDEX_FOLLOW }),
    alternates: { canonical: lp(lang, path), languages: indexedAlternates(path, (l) => chartCountryIndexable(l, country)) },
    ...socialMetadata(lang, lp(lang, path), title),
  };
}

/** /top-charts/<store>/<country> — 12 categories, top 3 each. */
export async function CountryCharts({ lang, params }: { lang: Locale; params: CountryChartsParams }) {
  const sel = resolve(params);
  if (!sel) notFound();
  const { platform, country } = sel;
  const m = getMessages(lang);
  const t = m.charts.country;
  const charts = await getCountryCharts(platform, country);
  const byKey = new Map(charts.map((c) => [`${c.category}|${c.chart}`, c]));
  const store = m.common.stores[platform];
  const countryName = countryLabel(lang, country);

  return (
    <>
      <SiteHeader active="charts" lang={lang} />
      <main id="main" tabIndex={-1} className="page">
        <Breadcrumbs
          label={m.common.breadcrumb}
          items={[
            { name: m.common.nav.topCharts, href: lp(lang, '/top-charts') },
            { name: `${store} · ${countryName}`, href: lp(lang, chartPath(platform, country)) },
          ]}
        />
        <h1 className="mt-4 page-title">
          {fmt(t.title, { store })} <span className="text-muted">· {countryFlag(country)} {countryName}</span>
        </h1>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <StoreSwitch
            current={platform}
            hrefs={{ ios: lp(lang, chartPath('ios', country)), android: lp(lang, chartPath('android', country)) }}
            labels={m.common.stores}
            label={m.charts.storeNav}
          />
          <nav aria-label={m.charts.countryNav} className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <ul className="flex gap-2 text-sm sm:flex-wrap">
              {CHART_COUNTRIES.filter((c) => c !== country).map((c) => (
                <li key={c} className="shrink-0">
                  <Link href={lp(lang, chartPath(platform, c))} className="block rounded-full border border-border px-3 py-1 whitespace-nowrap text-muted hover:text-text">
                    {countryFlag(c)} {countryLabel(lang, c)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CHART_CATEGORIES.map((cat) => {
            const free = byKey.get(`${cat.id}|free`);
            return (
              <section key={cat.id} className="card flex min-w-0 flex-col p-5" aria-labelledby={`cat-${cat.id}`}>
                <h2 id={`cat-${cat.id}`} className="font-semibold">
                  <Link href={lp(lang, chartPath(platform, country, cat.id, 'free'))} className="hover:text-accent-text">
                    {categoryLabel(m, cat.id)}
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
                  {!free && <li className="text-sm text-faint">{t.noData}</li>}
                </ol>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                  {CHART_TYPES.map((c) =>
                    byKey.has(`${cat.id}|${c.id}`) ? (
                      <Link
                        key={c.id}
                        href={lp(lang, chartPath(platform, country, cat.id, c.id))}
                        className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-accent-text hover:border-border-strong hover:bg-surface-2"
                      >
                        {m.common.charts[c.id]}
                      </Link>
                    ) : null,
                  )}
                </div>
              </section>
            );
          })}
        </div>
        <SignupCta lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
