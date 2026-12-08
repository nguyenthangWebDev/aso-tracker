import Link from 'next/link';
import {
  CHART_CATEGORIES,
  CHART_COUNTRIES,
  CHART_TYPES,
  countryFlag,
  countryName,
  chartPath,
} from '@aso/shared';
import { CHART_PREVIEW, chartHref, getChart, type ChartSelection } from '@/lib/top-charts';
import { ChartCountrySelect } from './chart-country-select';
import { ChartList } from './chart-list';

const fmtDate = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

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
    <div className="flex rounded-lg border border-border p-0.5 text-sm" role="group" aria-label={label}>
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


export async function TopCharts({ sel }: { sel: ChartSelection }) {
  const { items: all, previous, checkedOn } = await getChart(sel);
  const items = all.slice(0, CHART_PREVIEW);
  const storeName = sel.platform === 'ios' ? 'App Store' : 'Google Play';

  return (
    <section id="top-charts" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">Top charts</h2>
          <p className="mt-1 text-sm text-muted">
            {sel.category.label} · {CHART_TYPES.find((c) => c.id === sel.chart)?.label} · {countryFlag(sel.country)}{' '}
            {countryName(sel.country)} · {storeName}
            {checkedOn && <> · updated {fmtDate(checkedOn)}</>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Store"
            items={[
              { id: 'ios', label: 'App Store' },
              { id: 'android', label: 'Google Play' },
            ]}
            active={sel.platform}
            href={(id) => chartHref(sel, { store: id })}
          />
          <ChartCountrySelect
            value={sel.country}
            options={CHART_COUNTRIES.map((c) => ({
              code: c,
              label: `${countryFlag(c)} ${countryName(c)}`,
              href: chartHref(sel, { country: c }),
            }))}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Segmented label="Chart" items={CHART_TYPES} active={sel.chart} href={(id) => chartHref(sel, { chart: id })} />
      </div>

      <nav aria-label="Category" className="-mx-6 mt-4 overflow-x-auto px-6 pb-1">
        <ul className="flex gap-2">
          {CHART_CATEGORIES.map((c) => {
            const active = c.id === sel.category.id;
            return (
              <li key={c.id}>
                <Link
                  href={chartHref(sel, { cat: c.id })}
                  scroll={false}
                  aria-current={active ? 'true' : undefined}
                  className={`block rounded-full border px-3 py-1 text-sm whitespace-nowrap transition-colors ${
                    active ? 'border-accent bg-accent/15 text-text' : 'border-border text-muted hover:border-faint hover:text-text'
                  }`}
                >
                  {c.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {items.length === 0 ? (
        <div className="card mt-6 p-12 text-center text-muted">
          {sel.platform === 'android' && sel.chart === 'paid'
            ? 'Google Play does not publish a Top Paid chart for this category and country.'
            : 'No chart data for this selection yet. Charts are collected once a day.'}
        </div>
      ) : (
        <div className="mt-6">
          <ChartList items={items} previous={previous} platform={sel.platform} country={sel.country} />
        </div>
      )}
      {all.length > 0 && (
        <div className="mt-4 text-center">
          <Link href={chartPath(sel.platform, sel.country, sel.category.id, sel.chart)} className="btn-ghost">
            See the full top {all.length} →
          </Link>
        </div>
      )}
      <p className="mt-3 text-xs text-faint">
        Source: public {storeName} charts. Arrows compare with the previous day. Not affiliated with Apple or Google.
      </p>
    </section>
  );
}
