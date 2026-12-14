import Link from 'next/link';
import { compactNumber } from '@aso/shared';
import { AppIcon } from '@/components/app-icon';
import { fmt, localDate, lp, type Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages';
import type { RisingApp, RisingData } from '@/lib/play-apps';
import { risingAppPath } from '@/views/rising-detail';
import type { PlatformValue } from '@aso/shared';

/** Home block: Google Play apps published today (else this week) + the fastest growing. Hidden when there is no data. */
export function RisingTeaser({ data, ios, t, lang, first = false }: { data: RisingData; ios: RisingData; t: Messages['home']['rising']; lang: Locale; first?: boolean }) {
  if (data.recent.length === 0 && data.fastest.length === 0 && ios.recent.length === 0 && ios.fastest.length === 0) return null;
  return (
    <section id="rising" className={`mx-auto max-w-6xl scroll-mt-20 px-6 ${first ? 'pt-10 pb-4' : 'py-12'}`} aria-labelledby="rising-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-accent-text">{t.eyebrow}</p>
          <h2 id="rising-heading" className={`mt-2 font-semibold tracking-tight ${first ? 'text-3xl sm:text-4xl' : 'text-3xl'}`}>{t.title}</h2>
          <p className="mt-1 text-sm text-muted">{t.lead}</p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <Link href={lp(lang, '/rising-apps')} className="text-accent-text hover:underline">{t.seeAll} →</Link>
          <Link href={lp(lang, '/rising-apps/opportunities')} className="text-accent-text hover:underline">{t.opportunities} →</Link>
        </div>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <FreshCard data={data} store="android" title={t.recent} todayTitle={t.today} none={t.none} installsLabel={t.installs} lang={lang} />
        <FreshCard data={ios} store="ios" title={t.recent} todayTitle={t.today} none={t.none} installsLabel={t.ratings} lang={lang} />
        <FastCard apps={data.fastest} store="android" title={t.fastest} metric={t.perDay} age={t.age} lang={lang} />
        <FastCard apps={ios.fastest} store="ios" title={t.fastestIos} metric={t.ratingsPerDay} age={t.age} lang={lang} />
      </div>
      <p className="mt-3 text-xs text-faint">{t.note}</p>
    </section>
  );
}

const STORE_NAME = { android: 'Google Play', ios: 'App Store' } as const;

function FreshCard({ data, store, title, todayTitle, none, installsLabel, lang }: { data: RisingData; store: PlatformValue; title: string; todayTitle: string; none: string; installsLabel: string; lang: Locale }) {
  const today = data.publishedToday.length > 0;
  const list = (today ? data.publishedToday : data.recent).slice(0, 6);
  return (
    <div className="card min-w-0 p-5">
      <h3 className="font-semibold">{today ? todayTitle : fmt(title, { n: 7 })} · {STORE_NAME[store]}</h3>
      {list.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{none}</p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {list.map((a) => (
            <li key={a.id}>
              <Link href={lp(lang, risingAppPath(store, a.id))} className="flex items-center gap-3 py-2.5 hover:bg-surface-2/40">
                <AppIcon src={a.icon} name={a.name} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{a.name}</p>
                  <p className="truncate text-xs text-muted">{localDate(lang, a.released)}{a.developer ? ` · ${a.developer}` : ''}</p>
                </div>
                <span className="shrink-0 text-xs text-muted">{fmt(installsLabel, { n: compactNumber(a.installs) })}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FastCard({ apps, store, title, metric, age, lang }: { apps: RisingApp[]; store: PlatformValue; title: string; metric: string; age: string; lang: Locale }) {
  if (apps.length === 0) return null;
  return (
    <div className="card min-w-0 p-5">
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-3 divide-y divide-border">
        {apps.slice(0, 5).map((a) => (
          <li key={a.id}>
            <Link href={lp(lang, risingAppPath(store, a.id))} className="flex items-center gap-3 py-2.5 hover:bg-surface-2/40">
              <AppIcon src={a.icon} name={a.name} size={36} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{a.name}</p>
                <p className="truncate text-xs text-muted">{fmt(age, { n: a.ageDays })}</p>
              </div>
              <span className="shrink-0 text-xs font-medium text-accent-text">{fmt(metric, { n: compactNumber(a.perDay) })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
