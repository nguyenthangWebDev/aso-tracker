import Link from 'next/link';
import type { Metadata } from 'next';
import { compactNumber, type PlatformValue } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { SignupCta } from '@/components/signup-cta';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { AppIcon } from '@/components/app-icon';
import { fmt, localDate, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { genreLabel, getRisingData, type RisingApp } from '@/lib/play-apps';
import { pageMetadata } from './page-metadata';
import { risingAppPath } from './rising-detail';

export const RISING_PATH = '/rising-apps';
export const RISING_IOS_PATH = '/rising-apps/app-store';
export const OPPORTUNITIES_PATH = '/rising-apps/opportunities';
const risingPath = (store: PlatformValue) => (store === 'ios' ? RISING_IOS_PATH : RISING_PATH);
const STORE_NAME = { android: 'Google Play', ios: 'App Store' } as const;

export function risingMetadata(lang: Locale, store: PlatformValue = 'android'): Metadata {
  const t = getMessages(lang).rising.list[store];
  return pageMetadata(lang, risingPath(store), t.title, t.description);
}

function AppRow({ a, metric, store, lang }: { a: RisingApp; metric: string; store: PlatformValue; lang: Locale }) {
  const t = getMessages(lang).rising;
  return (
    <li className="flex items-center gap-3 py-3">
      <AppIcon src={a.icon} name={a.name} size={40} />
      <div className="min-w-0 flex-1">
        <Link href={lp(lang, risingAppPath(store, a.id))} className="block truncate font-medium hover:underline">
          {a.name}
        </Link>
        <p className="truncate text-xs text-muted">
          {a.genre ? `${genreLabel(a.genre)} · ` : ''}
          {fmt(t.common.released, { date: localDate(lang, a.released) })}
          {a.developer ? ` · ${a.developer}` : ''}
        </p>
      </div>
      <span className="shrink-0 text-right text-sm font-medium text-accent-text">{metric}</span>
    </li>
  );
}

export async function RisingPage({ lang = 'en', store = 'android' }: { lang?: Locale; store?: PlatformValue }) {
  const t = getMessages(lang).rising;
  const c = t.list[store];
  const storeName = STORE_NAME[store];
  const data = await getRisingData(store);
  const fresh = data.publishedToday.length > 0 ? data.publishedToday : data.recent;
  return (
    <>
      <SiteHeader active="rising" lang={lang} />
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-12">
        <Breadcrumbs
          items={[
            { name: t.common.home, href: lp(lang, '/') },
            { name: t.common.risingApps, href: lp(lang, RISING_PATH) },
            ...(store === 'ios' ? [{ name: storeName, href: lp(lang, RISING_IOS_PATH) }] : []),
          ]}
        />
        <div className="mt-6 max-w-3xl">
          <p className="text-sm font-medium text-accent-text">{fmt(t.common.radar, { store: storeName })}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{c.title}</h1>
          <nav aria-label={t.common.storeNav} className="mt-4 flex gap-2">
            {(['android', 'ios'] as const).map((st) => (
              <Link
                key={st}
                href={lp(lang, risingPath(st))}
                aria-current={st === store ? 'page' : undefined}
                className={`rounded-lg border px-3 py-1.5 text-sm ${st === store ? 'border-primary bg-primary/20 text-text' : 'border-border text-muted hover:text-text'}`}
              >
                {STORE_NAME[st]}
              </Link>
            ))}
          </nav>
          <p className="mt-4">
            <Link href={lp(lang, OPPORTUNITIES_PATH)} className="text-sm text-accent-text underline underline-offset-2">
              {t.common.opportunitiesLink}
            </Link>
          </p>
          <p className="mt-4 text-lg text-muted">
            {c.intro} {fmt(t.common.updated, { date: localDate(lang, data.today) })}
          </p>
        </div>

        <section className="mt-10" aria-labelledby="fresh-h">
          <h2 id="fresh-h" className="text-2xl font-semibold tracking-tight">
            {data.publishedToday.length > 0 ? t.list.publishedToday : t.list.publishedWeek}
          </h2>
          <p className="mt-1 text-sm text-muted">{t.list.freshNote}</p>
          {fresh.length === 0 ? (
            <p className="card mt-4 p-5 text-sm text-muted">{t.list.freshNone}</p>
          ) : (
            <ul className="card mt-4 divide-y divide-border px-5">
              {fresh.map((a) => (
                <AppRow key={a.id} a={a} store={store} lang={lang} metric={fmt(c.metric, { n: compactNumber(a.installs) })} />
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12" aria-labelledby="fast-h">
          <h2 id="fast-h" className="text-2xl font-semibold tracking-tight">{t.list.fastTitle}</h2>
          <p className="mt-1 text-sm text-muted">{fmt(c.fastSub, { n: data.total })}</p>
          <ol className="card mt-4 divide-y divide-border px-5">
            {data.fastest.map((a) => (
              <AppRow
                key={a.id}
                a={a}
                store={store}
                lang={lang}
                metric={fmt(c.growth, { rate: compactNumber(a.perDay), n: compactNumber(a.installs), d: a.ageDays || 1 })}
              />
            ))}
          </ol>
        </section>

        {data.pain.length > 0 && (
          <section className="mt-12" aria-labelledby="pain-h">
            <h2 id="pain-h" className="text-2xl font-semibold tracking-tight">{t.list.painTitle}</h2>
            <p className="mt-1 text-sm text-muted">{t.list.painLead}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {data.pain.map((g) => (
                <div key={g.genre} className="card p-5">
                  <h3 className="font-semibold">{genreLabel(g.genre)}</h3>
                  <p className="text-xs text-muted">{fmt(t.list.lowStar, { n: g.n, apps: g.apps })}</p>
                  <ul className="mt-3 space-y-2">
                    {g.topics.slice(0, 4).map((tp) => (
                      <li key={tp.topic} className="text-sm">
                        <div className="flex justify-between"><span>{t.topics.label[tp.topic]}</span><span className="text-muted">{tp.pct}%</span></div>
                        <div className="mt-1 h-1.5 rounded-full bg-surface-2"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.min(100, tp.pct)}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        <p className="mt-10 text-sm text-muted">
          {fmt(t.list.dataFrom, { store: storeName })} {c.footnote} {t.list.trackCta}{' '}
          <Link href="/dashboard" className="text-accent-text underline underline-offset-2">{t.common.startFree}</Link>
        </p>
        <SignupCta lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
