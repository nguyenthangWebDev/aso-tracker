import Link from 'next/link';
import type { Metadata } from 'next';
import { PAIN_TOPICS, compactNumber, painShare, type PlatformValue } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { SignupCta } from '@/components/signup-cta';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { AppIcon } from '@/components/app-icon';
import { fmt, localCountryName, localDate, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { appStoreLink, genreLabel, playLink, type AppDetailData } from '@/lib/play-apps';
import { pageMetadata } from './page-metadata';
import { AppRankPanel } from '@/components/app-rank-panel';
import { countryFlag } from '@aso/shared';
import { improvementPlan, type Improvement } from '@/lib/improvements';

export const storeSlug = (s: PlatformValue) => (s === 'ios' ? 'app-store' : 'google-play');
export const storeFromSlug = (slug: string): PlatformValue | null => (slug === 'app-store' ? 'ios' : slug === 'google-play' ? 'android' : null);
export const risingAppPath = (s: PlatformValue, id: string) => `/rising-apps/${storeSlug(s)}/${id}`;
const STORE_NAME = { android: 'Google Play', ios: 'App Store' } as const;

export function risingDetailMetadata(lang: Locale, d: AppDetailData | null, store: PlatformValue, id: string): Metadata {
  const t = getMessages(lang).rising;
  if (!d) return { title: t.detail.notFound, robots: { index: false } };
  const vars = { name: d.app.name, store: STORE_NAME[store], dev: d.app.developer ?? t.common.unknownDeveloper, date: localDate(lang, d.app.released) };
  // "new app" only fits apps that really are new; older apps get a neutral title.
  const title = d.app.ageDays > 365 ? t.detail.metaTitleOld : t.detail.metaTitle;
  const meta = pageMetadata(lang, risingAppPath(store, id), fmt(title, vars), fmt(t.detail.metaDescription, vars));
  // Chart apps without store details or review data make thin pages: useful to visitors, kept out of the index.
  return d.details || d.pain ? meta : { ...meta, robots: { index: false, follow: true } };
}

export function RisingDetailPage({ d, lang = 'en' }: { d: AppDetailData; lang?: Locale }) {
  const t = getMessages(lang).rising;
  const x = t.detail;
  const { app, details, pain, store } = d;
  const storeName = STORE_NAME[store];
  const topics = pain
    ? PAIN_TOPICS.map((tp) => ({ topic: tp, pct: painShare(pain, tp, 20) }))
        .filter((r): r is { topic: (typeof PAIN_TOPICS)[number]; pct: number } => r.pct !== null && r.pct >= 3)
        .sort((a, b) => b.pct - a.pct)
    : [];
  const plan = improvementPlan({ pain, genreAvg: d.genreAvg, details, today: d.today });
  const hist = details?.histogram;
  const histTotal = hist ? Object.values(hist).reduce((a, b) => a + b, 0) : 0;
  const countries = [...new Set([...d.ranks.map((r) => r.country), ...d.history.map((r) => r.country)])]
    .map((code) => ({ code, name: localCountryName(lang, code, code.toUpperCase()), flag: countryFlag(code), best: Math.min(...d.ranks.filter((r) => r.country === code).map((r) => r.rank), 999) }))
    .sort((a, b) => a.best - b.best)
    .map(({ code, name, flag }) => ({ code, name, flag }));
  return (
    <>
      <SiteHeader active="rising" lang={lang} />
      <main id="main" tabIndex={-1} className="page">
        <Breadcrumbs
          items={[
            { name: t.common.home, href: lp(lang, '/') },
            { name: t.common.risingApps, href: lp(lang, '/rising-apps') },
            { name: app.name, href: lp(lang, risingAppPath(store, app.id)) },
          ]}
        />
        <header className="mt-6 flex flex-wrap items-center gap-4">
          <AppIcon src={app.icon} name={app.name} size={72} />
          <div className="min-w-0 flex-1">
            <p className="eyebrow">{storeName} · {app.genre ? genreLabel(app.genre) : t.common.appFallback}</p>
            <h1 className="mt-1 page-title">{app.name}</h1>
            <p className="text-sm text-muted">{app.developer ?? ''} · {fmt(t.common.released, { date: localDate(lang, app.released) })}</p>
          </div>
          <Link href={`/dashboard?add=${encodeURIComponent(store === 'ios' ? appStoreLink(app.id) : playLink(app.id))}`} rel="nofollow" prefetch={false} className="btn-ghost px-5 py-2.5">
            {getMessages(lang).charts.list.track}
          </Link>
          <a href={store === 'ios' ? appStoreLink(app.id) : playLink(app.id)} target="_blank" rel="noopener nofollow" className="btn-primary px-5 py-2.5">
            {fmt(x.openIn, { store: storeName })}
          </a>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-4" aria-label={x.keyNumbers}>
          <Stat label={store === 'ios' ? x.ratings : x.installsEst} value={`${compactNumber(app.installs)}${store === 'ios' ? '' : '+'}`} />
          <Stat label={store === 'ios' ? x.growthRatings : x.growthInstalls} value={compactNumber(app.perDay)} />
          <Stat label={x.age} value={ageText(x, app.ageDays)} />
          <Stat label={x.rating} value={app.score ? `${app.score.toFixed(1)} ★` : '—'} />
        </section>

        {countries.length > 0 && (
          <AppRankPanel
            countries={countries}
            ranks={d.ranks.map((r) => ({ ...r, around: r.around.map((a) => ({ id: a.id, name: a.name, rank: a.rank, href: a.page ? lp(lang, risingAppPath(store, a.id)) : null })) }))}
            history={d.history}
            appName={app.name}
            locale={lang}
            markers={d.versions.filter((v) => v.updated_on).map((v) => ({ date: v.updated_on as string, label: v.version }))}
            chartText={getMessages(lang).app.chart}
            text={{ ...x.ranks, notRanked: getMessages(lang).app.chart.notRanked }}
          />
        )}

        {details && details.screenshots.length > 0 && (
          <section className="mt-10" aria-labelledby="shots-h">
            <h2 id="shots-h" className="text-xl font-semibold">{x.screenshots}</h2>
            <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
              {[...new Set(details.screenshots)].map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt={fmt(x.screenshotAlt, { name: app.name, i: i + 1 })} loading="lazy" referrerPolicy="no-referrer" className="h-80 w-auto shrink-0 rounded-xl border border-border" />
              ))}
            </div>
          </section>
        )}

        {details && (
          <section className="mt-10 grid gap-6 md:grid-cols-2" aria-labelledby="about-h">
            <div>
              <h2 id="about-h" className="text-xl font-semibold">{x.about}</h2>
              {details.summary && !details.description.includes(details.summary) && <p className="mt-2 text-sm font-medium">{details.summary}</p>}
              <p className="mt-2 whitespace-pre-line text-sm text-muted" lang="en">{details.description}{details.description.length >= 700 ? '…' : ''}</p>
              <p className="mt-1 text-xs text-faint">{x.aboutNote}</p>
            </div>
            <div className="card self-start p-5">
              <h2 className="text-xl font-semibold">{x.monetization}</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-muted">
                <li>{x.price}: <span className="text-text">{details.priceText ?? (d.free ? x.free : x.paid)}</span></li>
                {details.iap !== null && <li>{x.iap}: <span className="text-text">{details.iap ? `${x.yes}${details.iapRange ? ` (${details.iapRange})` : ''}` : x.no}</span></li>}
                {details.ads !== null && <li>{x.ads}: <span className="text-text">{details.ads ? x.yes : x.no}</span></li>}
                {details.contentRating && <li>{x.contentRating}: <span className="text-text">{details.contentRating}</span></li>}
                {details.version && <li>{x.version}: <span className="text-text">{details.version}{details.updated ? ` · ${fmt(x.updatedOn, { date: localDate(lang, details.updated) })}` : ''}</span></li>}
              </ul>
              <p className="mt-3 text-xs text-faint">{x.revenueNote}</p>
            </div>
          </section>
        )}

        {d.versions.length > 0 && (
          <section className="mt-10" aria-labelledby="ver-h">
            <h2 id="ver-h" className="text-xl font-semibold">{x.versionsTable.title}</h2>
            <div className="card mt-3 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-surface-2 text-left text-xs text-muted">
                  <tr><th scope="col" className="px-4 py-2 font-medium">{x.version}</th><th scope="col" className="px-4 py-2 text-right font-medium">{x.versionsTable.date}</th></tr>
                </thead>
                <tbody>
                  {d.versions.map((v) => (
                    <tr key={v.version} className="border-t border-border">
                      <td className="px-4 py-2 tabular-nums">{v.version}</td>
                      <td className="px-4 py-2 text-right text-muted">{v.updated_on ? localDate(lang, v.updated_on) : `${x.versionsTable.seen} ${localDate(lang, v.first_seen)}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-faint">{x.versionsTable.note}</p>
          </section>
        )}

        {d.iapItems && d.iapItems.length > 0 && (
          <section className="mt-10" aria-labelledby="iap-h">
            <h2 id="iap-h" className="text-xl font-semibold">{x.iapTable.title}</h2>
            <div className="card mt-3 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-surface-2 text-left text-xs text-muted">
                  <tr><th scope="col" className="px-4 py-2 font-medium">{x.iapTable.item}</th><th scope="col" className="px-4 py-2 text-right font-medium">{x.iapTable.price}</th></tr>
                </thead>
                <tbody>
                  {d.iapItems.map((r) => (
                    <tr key={`${r.title}-${r.price}`} className="border-t border-border">
                      <td className="px-4 py-2">{r.title}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-muted">{r.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-faint">{x.iapTable.note}</p>
          </section>
        )}

        {hist && histTotal > 0 && (
          <section className="mt-10" aria-labelledby="hist-h">
            <h2 id="hist-h" className="text-xl font-semibold">{x.distribution}</h2>
            <ul className="mt-3 space-y-1.5">
              {([5, 4, 3, 2, 1] as const).map((n) => {
                const pct = Math.round((hist[String(n) as '1'] / histTotal) * 100);
                return (
                  <li key={n} className="flex items-center gap-3 text-sm">
                    <span className="w-10 text-muted">{n} ★</span>
                    <div className="h-2 flex-1 rounded-full bg-surface-2"><div className="h-2 rounded-full bg-primary" style={{ width: `${pct}%` }} /></div>
                    <span className="w-10 text-right text-muted">{pct}%</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {(pain && topics.length > 0) || details || app.ageDays < 365 ? (
        <section className="mt-10" aria-labelledby="fb-h">
          <h2 id="fb-h" className="text-xl font-semibold">{x.unhappy}</h2>
          {pain && topics.length > 0 ? (
            <>
              <p className="mt-1 text-sm text-muted">{fmt(x.unhappyLead, { n: pain.n })}</p>
              <ul className="mt-4 grid gap-4 md:grid-cols-2">
                {topics.slice(0, 6).map((r) => (
                  <li key={r.topic} className="card p-4">
                    <div className="flex justify-between text-sm font-medium"><span>{t.topics.label[r.topic]}</span><span>{r.pct}%</span></div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-surface-2"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.min(100, r.pct)}%` }} /></div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="card mt-3 p-4 text-sm text-muted">{x.unhappyNone}</p>
          )}
        </section>
        ) : null}

        {(details || pain) && (
        <section className="mt-10" aria-labelledby="improve-h">
          <h2 id="improve-h" className="text-xl font-semibold">{x.improve.title}</h2>
          <p className="mt-1 max-w-3xl text-sm text-muted">{x.improve.lead}</p>
          {plan.length === 0 ? (
            <p className="card mt-3 p-4 text-sm text-muted">{x.improve.none}</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {plan.map((item, i) => (
                <ImprovementItem key={item.kind === 'topic' ? item.topic : item.kind} item={item} n={i + 1} lang={lang} genre={app.genre ? genreLabel(app.genre) : null} />
              ))}
            </ol>
          )}
          <p className="mt-2 text-xs text-faint">{x.improve.note}</p>
        </section>
        )}

        <p className="mt-10 text-sm text-muted">
          {fmt(x.refreshed, { store: storeName })} {store === 'android' ? x.installsNote : x.ratingsNote}{' '}
          <Link href={lp(lang, store === 'ios' ? '/rising-apps/app-store' : '/rising-apps')} className="text-accent-text underline underline-offset-2">{x.back}</Link>
        </p>
        <SignupCta lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}

function ImprovementItem({ item, n, lang, genre }: { item: Improvement; n: number; lang: Locale; genre: string | null }) {
  const t = getMessages(lang).rising;
  const x = t.detail.improve;
  let title: string;
  let detail: string | null = null;
  let body: string;
  let above = false;
  switch (item.kind) {
    case 'topic':
      title = t.topics.label[item.topic];
      above = item.avg !== null && item.pct >= item.avg + 5;
      detail = item.avg !== null && genre ? fmt(x.above, { pct: item.pct, avg: item.avg, genre }) : fmt(x.common, { pct: item.pct });
      body = t.topics.advice[item.topic];
      break;
    case 'lowStar':
      title = fmt(x.lowStarTitle, { pct: item.pct });
      body = x.lowStarBody;
      break;
    case 'stale':
      title = fmt(x.staleTitle, { n: item.days });
      body = x.staleBody;
      break;
    case 'fewShots':
      title = fmt(x.fewShotsTitle, { n: item.n });
      body = x.fewShotsBody;
      break;
    case 'shortDesc':
      title = x.shortDescTitle;
      body = x.shortDescBody;
      break;
  }
  return (
    <li className="card flex gap-4 p-4 sm:p-5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-accent-text tabular-nums">{n}</span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">{title}</h3>
          {above && <span className="rounded-full bg-[#f59e0b]/15 px-2 py-0.5 text-[11px] font-semibold text-[#fbbf24]">{x.badge}</span>}
        </div>
        {detail && <p className="mt-1 text-sm text-secondary">{detail}</p>}
        <p className="mt-1 text-sm text-muted">{body}</p>
      </div>
    </li>
  );
}

function ageText(x: { days: string; months: string; years: string }, days: number) {
  if (days >= 730) return fmt(x.years, { n: Math.floor(days / 365) });
  if (days >= 90) return fmt(x.months, { n: Math.floor(days / 30) });
  return fmt(x.days, { n: days });
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}
