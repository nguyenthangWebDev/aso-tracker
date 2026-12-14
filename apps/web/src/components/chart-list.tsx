import Link from 'next/link';
import { chartMovement, storeUrl, type Movement, type PlatformValue, type TopChartItem } from '@aso/shared';
import { AppIcon } from './app-icon';
import { Delta, IconExternal, IconPlus } from './icons';
import { risingAppPath } from '@/views/rising-detail';
import { fmt, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';

function MovementBadge({ m, newLabel }: { m: Movement; newLabel: string }) {
  switch (m.kind) {
    case 'up':
      return <Delta up by={m.by} className="text-xs" />;
    case 'down':
      return <Delta up={false} by={m.by} className="text-xs" />;
    case 'new':
      return <span className="rounded bg-accent/15 px-1 text-[10px] font-semibold text-accent-text">{newLabel}</span>;
    case 'same':
      return <span className="text-xs text-faint">–</span>;
    default:
      return null;
  }
}

/** Ranked app list used by the landing teaser and the full chart pages. */
export function ChartList({
  items,
  previous,
  platform,
  country,
  columns = true,
  lang = 'en',
  id,
  pages,
}: {
  items: TopChartItem[];
  previous: TopChartItem[] | null;
  platform: PlatformValue;
  country: string;
  columns?: boolean;
  lang?: Locale;
  id?: string;
  /** Apps that have an AppRank page: their name links there (store link becomes an icon). */
  pages?: Set<string>;
}) {
  const t = getMessages(lang).charts.list;
  const openIn = fmt(getMessages(lang).rising.detail.openIn, { store: getMessages(lang).common.stores[platform] });
  return (
    <ol id={id} className={`card gap-x-6 p-2 ${columns ? 'lg:columns-2' : ''}`}>
      {items.map((app, i) => {
        const position = i + 1;
        const link = storeUrl(platform, app.id, country);
        return (
          <li key={app.id} data-q={`${app.name} ${app.developer ?? ''}`.toLowerCase()} className="group flex break-inside-avoid items-center gap-2 rounded-lg px-2 py-2 hover:bg-surface-2/60 sm:gap-3 sm:px-3">
            <span className="w-7 shrink-0 text-right text-sm font-semibold tabular-nums text-muted">{position}</span>
            {previous && (
              <span className="flex w-9 shrink-0 justify-center">
                <MovementBadge m={chartMovement(app.id, position, previous)} newLabel={t.new} />
              </span>
            )}
            <AppIcon src={app.icon} name={app.name} size={40} />
            <div className="min-w-0 flex-1">
              {pages?.has(app.id) ? (
                <span className="flex min-w-0 items-center gap-1">
                  <Link href={lp(lang, risingAppPath(platform, app.id))} prefetch={false} className="truncate text-sm font-medium hover:text-accent-text" title={app.name}>
                    {app.name}
                  </Link>
                  <a href={link} target="_blank" rel="noreferrer" className="shrink-0 rounded p-1 text-faint hover:text-text" aria-label={`${openIn}: ${app.name}`} title={openIn}>
                    <IconExternal aria-hidden="true" />
                  </a>
                </span>
              ) : (
                <a href={link} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium hover:text-accent-text" title={app.name}>
                  {app.name}
                </a>
              )}
              <p className="truncate text-xs text-faint">{app.developer}</p>
            </div>
            <Link
              href={`/dashboard?add=${encodeURIComponent(link)}`}
              rel="nofollow"
              prefetch={false}
              className="inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-md border border-border text-xs font-semibold text-accent-text hover:border-border-strong hover:bg-primary/15 sm:px-2.5"
              title={fmt(t.trackTitle, { name: app.name })}
            >
              <IconPlus aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">{t.track}</span>
              <span className="sr-only"> {app.name}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/** Apps that climbed the most since the previous day (and newcomers). */
export function climbers(items: TopChartItem[], previous: TopChartItem[] | null, n = 5) {
  if (!previous) return [];
  return items
    .map((a, i) => ({ app: a, position: i + 1, m: chartMovement(a.id, i + 1, previous) }))
    .filter((x) => x.m.kind === 'up' || x.m.kind === 'new')
    .sort((a, b) => {
      const s = (x: typeof a) => (x.m.kind === 'up' ? x.m.by : 101 - x.position);
      return s(b) - s(a);
    })
    .slice(0, n);
}
