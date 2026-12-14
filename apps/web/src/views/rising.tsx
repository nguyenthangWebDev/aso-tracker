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

function AppRow({ a, metric, store, lang, n }: { a: RisingApp; metric: string; store: PlatformValue; lang: Locale; n?: number }) {
  const t = getMessages(lang).rising;
  return (
    <li className="flex items-center gap-3 py-3">
      {n !== undefined && <span className="w-6 shrink-0 text-right text-sm font-semibold text-muted tabular-nums">{n}</span>}
      <AppIcon src={a.icon} name={a.name} size={40} />
      <div className="min-w-0 flex-1">
        <Link href={lp(lang, risingAppPath(store, a.id))} className="block truncate font-semibold hover:text-accent-text">
          {a.name}
        </Link>
        <p className="truncate text-xs text-muted">
          {a.genre ? `${genreLabel(a.genre)} · ` : ''}
          {fmt(t.common.released, { date: localDate(lang, a.released) })}
          {a.developer ? ` · ${a.developer}` : ''}
        </p>
        <p className="text-sm font-semibold text-accent-text tabular-nums">{metric}</p>
      </div>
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
      <main id="main" tabIndex={-1} className="page">
        <Breadcrumbs
          items={[
            { name: t.common.home, href: lp(lang, '/') },
            { name: t.common.risingApps, href: lp(lang, RISING_PATH) },
            ...(store === 'ios' ? [{ name: storeName, href: lp(lang, RISING_IOS_PATH) }] : []),
          ]}
        />
        <div className="mt-6 max-w-3xl">
          <p className="eyebrow">{fmt(t.common.radar, { store: storeName })}</p>
          <h1 className="mt-2 page-title">{c.title}</h1>
          <p className="lead mt-3">{c.intro}</p>
        </div>

        {/* Store switch and data date come before the lists */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
          <div className="flex flex-wrap items-center gap-3">
            <nav aria-label={t.common.storeNav} className="flex gap-1.5">
              {(['android', 'ios'] as const).map((st) => (
                <Link
                  key={st}
                  href={lp(lang, risingPath(st))}
                  aria-current={st === store ? 'page' : undefined}
                  className={`flex min-h-10 items-center rounded-lg border px-3 text-sm font-semibold ${st === store ? 'border-accent-text/50 bg-primary/15 text-accent-text' : 'border-border text-text hover:bg-surface-2'}`}
                >
                  {STORE_NAME[st]}
                </Link>
              ))}
            </nav>
            <p className="text-sm text-muted">{fmt(t.common.updated, { date: localDate(lang, data.today) })}</p>
          </div>
          <Link href={lp(lang, OPPORTUNITIES_PATH)} className="btn-ghost min-h-10">
            {t.common.opportunitiesLink}
          </Link>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.35fr_1fr]">
          <section className="min-w-0" aria-labelledby="fast-h">
            <h2 id="fast-h" className="section-title">{t.list.fastTitle}</h2>
            <p className="mt-1 text-sm text-muted">{fmt(c.fastSub, { n: data.total })}</p>
            <ol className="card mt-4 divide-y divide-border px-4 sm:px-5">
              {data.fastest.map((a, i) => (
                <AppRow
                  key={a.id}
                  n={i + 1}
                  a={a}
                  store={store}
                  lang={lang}
                  metric={fmt(c.growth, { rate: compactNumber(a.perDay), n: compactNumber(a.installs), d: a.ageDays || 1 })}
                />
              ))}
            </ol>
          </section>

          <section className="min-w-0" aria-labelledby="fresh-h">
            <h2 id="fresh-h" className="section-title">
              {data.publishedToday.length > 0 ? t.list.publishedToday : t.list.publishedWeek}
            </h2>
            <p className="mt-1 text-sm text-muted">{t.list.freshNote}</p>
            {fresh.length === 0 ? (
              <p className="card mt-4 p-5 text-sm text-muted">{t.list.freshNone}</p>
            ) : (
              <ul className="card mt-4 divide-y divide-border px-4 sm:px-5">
                {fresh.map((a) => (
                  <AppRow key={a.id} a={a} store={store} lang={lang} metric={fmt(c.metric, { n: compactNumber(a.installs) })} />
                ))}
              </ul>
            )}
          </section>
        </div>

        {data.pain.length > 0 && (
          <section className="mt-12" aria-labelledby="pain-h">
            <h2 id="pain-h" className="section-title">{t.list.painTitle}</h2>
            <p className="mt-1 text-sm text-muted">{t.list.painLead}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
