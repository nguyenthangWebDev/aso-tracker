import Link from 'next/link';
import { CHART_CATEGORIES, CHART_COUNTRIES, CHART_TYPES, countryFlag, chartPath } from '@aso/shared';
import { CHART_PREVIEW, chartHref, getChart, type ChartSelection } from '@/lib/top-charts';
import { fmt, localDate, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { categoryLabel, countryLabel } from '@/views/charts-i18n';
import { ChartCountrySelect } from './chart-country-select';
import { ChartList } from './chart-list';
import { appsWithPage } from '@/lib/play-apps';

function Segmented<T extends string>({
  items,
  active,
  href,
  label,
}: {
  items: ReadonlyArray<{ id: T; label: string }>;
  active: T;
  href: (id: T) => string;
  label: string;
}) {
  return (
    <div className="no-scrollbar flex max-w-full overflow-x-auto rounded-lg border border-border p-0.5 text-sm" role="group" aria-label={label}>
      {items.map((i) => (
        <Link
          key={i.id}
          href={href(i.id)}
          scroll={false}
          aria-current={i.id === active ? 'true' : undefined}
          className={`rounded-md px-3 py-1.5 whitespace-nowrap ${i.id === active ? 'bg-surface-2 text-text' : 'text-muted hover:text-text'}`}
        >
          {i.label}
        </Link>
      ))}
    </div>
  );
}


export async function TopCharts({ sel, lang = 'en' }: { sel: ChartSelection; lang?: Locale }) {
  const { items: all, previous, checkedOn } = await getChart(sel);
  const items = all.slice(0, CHART_PREVIEW);
  const pages = await appsWithPage(sel.platform, items.map((a) => a.id));
  const m = getMessages(lang);
  const t = m.charts.teaser;
  const storeName = m.common.stores[sel.platform];
  const chartTypes = CHART_TYPES.map((c) => ({ id: c.id, label: m.common.charts[c.id] }));

  return (
    <section id="top-charts" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">{t.title}</h2>
          <p className="mt-1 text-sm text-muted">
            {categoryLabel(m, sel.category.id)} · {m.common.charts[sel.chart]} · {countryFlag(sel.country)}{' '}
            {countryLabel(lang, sel.country)} · {storeName}
            {checkedOn && <> · {fmt(t.updated, { date: localDate(lang, checkedOn) })}</>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label={t.storeLabel}
            items={[
              { id: 'ios', label: m.common.stores.ios },
              { id: 'android', label: m.common.stores.android },
            ]}
            active={sel.platform}
            href={(id) => chartHref(sel, { store: id }, lang)}
          />
          <ChartCountrySelect
            value={sel.country}
            label={t.countryLabel}
            options={CHART_COUNTRIES.map((c) => ({
              code: c,
              label: `${countryFlag(c)} ${countryLabel(lang, c)}`,
              href: chartHref(sel, { country: c }, lang),
            }))}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Segmented label={t.chartLabel} items={chartTypes} active={sel.chart} href={(id) => chartHref(sel, { chart: id }, lang)} />
      </div>

      <nav aria-label={t.categoryLabel} className="no-scrollbar -mx-4 mt-4 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:overflow-visible md:px-0">
        <ul className="flex gap-2 md:flex-wrap">
          {CHART_CATEGORIES.map((c) => {
            const active = c.id === sel.category.id;
            return (
              <li key={c.id}>
                <Link
                  href={chartHref(sel, { cat: c.id }, lang)}
                  aria-current={active ? 'true' : undefined}
                  className={`block rounded-full border px-3 py-1 text-sm whitespace-nowrap transition-colors ${
                    active ? 'border-accent bg-accent/15 text-text' : 'border-border text-muted hover:border-faint hover:text-text'
                  }`}
                >
                  {categoryLabel(m, c.id)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {items.length === 0 ? (
        <div className="card mt-6 p-12 text-center text-muted">
          {sel.platform === 'android' && sel.chart === 'paid'
            ? t.noPaid
            : t.noData}
        </div>
      ) : (
        <div className="mt-6">
          <ChartList items={items} previous={previous} platform={sel.platform} country={sel.country} lang={lang} pages={pages} />
        </div>
      )}
      {all.length > 0 && (
        <div className="mt-4 text-center">
          <Link href={lp(lang, chartPath(sel.platform, sel.country, sel.category.id, sel.chart))} className="btn-ghost">
            {fmt(t.seeFull, { n: all.length })}
          </Link>
        </div>
      )}
      <p className="mt-3 text-xs text-faint">
        {fmt(t.source, { store: storeName })}
      </p>
    </section>
  );
}
