import Link from 'next/link';
import {
  CHART_CATEGORIES,
  CHART_COUNTRIES,
  CHART_TYPES,
  chartMovement,
  countryFlag,
  countryName,
  storeUrl,
  type Movement,
} from '@aso/shared';
import { CHART_PREVIEW, chartHref, getChart, type ChartSelection } from '@/lib/top-charts';
import { AppIcon } from './app-icon';
import { ChartCountrySelect } from './chart-country-select';
import { Delta } from './icons';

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

function MovementBadge({ m }: { m: Movement }) {
  switch (m.kind) {
    case 'up':
      return <Delta up by={m.by} className="text-xs" />;
    case 'down':
      return <Delta up={false} by={m.by} className="text-xs" />;
    case 'new':
      return <span className="rounded bg-accent/15 px-1 text-[10px] font-semibold text-accent-text">NEW</span>;
    case 'same':
      return <span className="text-xs text-faint">–</span>;
    default:
      return null;
  }
}

export async function TopCharts({ sel }: { sel: ChartSelection }) {
  const { items: all, previous, checkedOn } = await getChart(sel);
  const items = sel.all ? all : all.slice(0, CHART_PREVIEW);
  const storeName = sel.platform === 'ios' ? 'App Store' : 'Google Play';

  return (
    <section id="top-charts" className="mx-auto max-w-6xl scroll-mt-4 px-6 py-12">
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
        <ol className="card mt-6 gap-x-6 p-2 lg:columns-2">
          {items.map((app, i) => {
            const position = i + 1;
            const link = storeUrl(sel.platform, app.id, sel.country);
            return (
              <li key={app.id} className="group flex break-inside-avoid items-center gap-2 rounded-lg px-2 py-2 hover:bg-surface-2/60 sm:gap-3 sm:px-3">
                <span className="w-6 shrink-0 text-right text-sm font-semibold tabular-nums text-muted">{position}</span>
                {previous && (
                  <span className="flex w-8 shrink-0 justify-center">
                    <MovementBadge m={chartMovement(app.id, position, previous)} />
                  </span>
                )}
                <AppIcon src={app.icon} name={app.name} size={40} />
                <div className="min-w-0 flex-1">
                  <a href={link} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium hover:text-accent-text" title={app.name}>
                    {app.name}
                  </a>
                  <p className="truncate text-xs text-faint">{app.developer}</p>
                </div>
                <Link
                  href={`/dashboard?add=${encodeURIComponent(link)}`}
                  className="inline-flex min-h-8 shrink-0 items-center rounded-md border border-border px-2.5 text-xs font-medium text-muted opacity-100 hover:border-accent-text hover:text-text sm:opacity-60 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                  title={`Track keyword ranks for ${app.name}`}
                >
                  Track
                </Link>
              </li>
            );
          })}
        </ol>
      )}
      {all.length > CHART_PREVIEW && (
        <div className="mt-4 text-center">
          <Link href={chartHref(sel, { all: !sel.all })} scroll={!sel.all} className="btn-ghost">
            {sel.all ? `Show top ${CHART_PREVIEW} only` : `Show all ${all.length}`}
          </Link>
        </div>
      )}
      <p className="mt-3 text-xs text-faint">
        Source: public {storeName} charts. Arrows compare with the previous day. Not affiliated with Apple or Google.
      </p>
    </section>
  );
}
