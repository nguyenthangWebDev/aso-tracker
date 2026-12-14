import Link from 'next/link';
import { compactNumber, type PlatformValue } from '@aso/shared';
import { AppIcon } from '@/components/app-icon';
import { fmt, lp, type Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages';
import { genreLabel, type RisingApp, type RisingData } from '@/lib/play-apps';
import { risingAppPath } from '@/views/rising-detail';
import { StoreTabs } from './store-tabs';

const STORE_NAME = { android: 'Google Play', ios: 'App Store' } as const;
const SHOWN = 3;

/**
 * Home block right under the hero: the 3 fastest-growing apps per store
 * (Google Play first), behind store tabs. A store with no growth data falls
 * back to its apps published in the last 7 days; a store with neither is
 * left out, and the block disappears when both are empty.
 */
export function RisingTeaser({ data, ios, t, lang }: { data: RisingData; ios: RisingData; t: Messages['home']['rising']; lang: Locale }) {
  const pick = (d: RisingData, store: PlatformValue) => {
    if (d.fastest.length > 0) return { apps: d.fastest.slice(0, SHOWN), metric: (a: RisingApp) => fmt(store === 'ios' ? t.ratingsPerDay : t.perDay, { n: compactNumber(a.perDay) }) };
    if (d.recent.length > 0) return { apps: d.recent.slice(0, SHOWN), metric: (a: RisingApp) => fmt(store === 'ios' ? t.ratings : t.installs, { n: compactNumber(a.installs) }) };
    return null;
  };
  const tabs = (
    [
      ['android', pick(data, 'android')],
      ['ios', pick(ios, 'ios')],
    ] as const
  ).flatMap(([store, p]) =>
    p
      ? [
          {
            id: store,
            label: STORE_NAME[store],
            content: (
              <ul className="mt-3 grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
                {p.apps.map((a) => (
                  <li key={a.id} className="min-w-0 md:px-4 md:first:pl-0 md:last:pr-0">
                    <Link href={lp(lang, risingAppPath(store, a.id))} className="group flex items-center gap-3 py-3">
                      <AppIcon src={a.icon} name={a.name} size={48} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold group-hover:text-accent-text">{a.name}</p>
                        <p className="truncate text-sm text-muted">{[a.genre ? genreLabel(a.genre) : null, a.developer].filter(Boolean).join(' · ')}</p>
                        <p className="text-sm font-semibold text-accent-text tabular-nums">{p.metric(a)}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ),
          },
        ]
      : [],
  );
  if (tabs.length === 0) return null;
  return (
    <section id="rising" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-10 sm:px-6" aria-labelledby="rising-heading">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id="rising-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">{t.homeTitle}</h2>
          <p className="mt-1 text-secondary">{t.homeLead}</p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
          <Link href={lp(lang, '/rising-apps')} className="text-accent-text hover:underline">{t.seeAll} →</Link>
        </div>
      </div>
      <div className="card mt-5 p-4 sm:p-5">
        <StoreTabs label={t.storeLabel} tabs={tabs} />
      </div>
      <p className="mt-2 text-xs text-faint">{t.noteBoth}</p>
    </section>
  );
}
