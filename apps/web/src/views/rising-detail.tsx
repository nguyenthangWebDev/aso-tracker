import Link from 'next/link';
import type { Metadata } from 'next';
import { PAIN_TOPICS, compactNumber, painShare, type PlatformValue } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { AppIcon } from '@/components/app-icon';
import { TOPIC_ADVICE, TOPIC_LABEL } from '@/lib/pain-copy';
import { appStoreLink, genreLabel, playLink, type AppDetailData } from '@/lib/play-apps';
import { englishPageMetadata } from './page-metadata';

export const storeSlug = (s: PlatformValue) => (s === 'ios' ? 'app-store' : 'google-play');
export const storeFromSlug = (slug: string): PlatformValue | null => (slug === 'app-store' ? 'ios' : slug === 'google-play' ? 'android' : null);
export const risingAppPath = (s: PlatformValue, id: string) => `/rising-apps/${storeSlug(s)}/${id}`;

const dateLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function risingDetailMetadata(d: AppDetailData | null, store: PlatformValue, id: string): Metadata {
  if (!d) return { title: 'App not found', robots: { index: false } };
  const storeName = store === 'ios' ? 'App Store' : 'Google Play';
  return englishPageMetadata(
    risingAppPath(store, id),
    `${d.app.name}: new ${storeName} app — growth and user feedback`,
    `${d.app.name} by ${d.app.developer ?? 'unknown developer'}, released ${dateLabel(d.app.released)} on ${storeName}. Growth estimate, screenshots and what users complain about in 1–2 star reviews.`,
  );
}

export function RisingDetailPage({ d }: { d: AppDetailData }) {
  const { app, details, pain, store } = d;
  const storeName = store === 'ios' ? 'App Store' : 'Google Play';
  const unit = store === 'ios' ? 'ratings' : 'installs';
  const topics = pain
    ? PAIN_TOPICS.map((t) => ({ topic: t, pct: painShare(pain, t, 20) })).filter((t): t is { topic: (typeof PAIN_TOPICS)[number]; pct: number } => t.pct !== null && t.pct >= 3).sort((a, b) => b.pct - a.pct)
    : [];
  const hist = details?.histogram;
  const histTotal = hist ? Object.values(hist).reduce((a, b) => a + b, 0) : 0;
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-12">
        <Breadcrumbs
          items={[
            { name: 'Home', href: '/' },
            { name: 'Rising apps', href: '/rising-apps' },
            { name: app.name, href: risingAppPath(store, app.id) },
          ]}
        />
        <header className="mt-6 flex flex-wrap items-center gap-4">
          <AppIcon src={app.icon} name={app.name} size={72} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-accent-text">{storeName} · {app.genre ? genreLabel(app.genre) : 'App'}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">{app.name}</h1>
            <p className="text-sm text-muted">{app.developer ?? ''} · released {dateLabel(app.released)}</p>
          </div>
          <a href={store === 'ios' ? appStoreLink(app.id) : playLink(app.id)} target="_blank" rel="noopener nofollow" className="btn-primary px-5 py-2.5">
            Open in {storeName}
          </a>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-4" aria-label="Key numbers">
          <Stat label={store === 'ios' ? 'Ratings' : 'Installs (est.)'} value={`${compactNumber(app.installs)}${store === 'ios' ? '' : '+'}`} />
          <Stat label={`Growth (${unit}/day)`} value={compactNumber(app.perDay)} />
          <Stat label="Age" value={`${app.ageDays} days`} />
          <Stat label="Rating" value={app.score ? `${app.score.toFixed(1)} ★` : '—'} />
        </section>

        {details && details.screenshots.length > 0 && (
          <section className="mt-10" aria-labelledby="shots-h">
            <h2 id="shots-h" className="text-xl font-semibold">Screenshots</h2>
            <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
              {[...new Set(details.screenshots)].map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt={`${app.name} screenshot ${i + 1}`} loading="lazy" referrerPolicy="no-referrer" className="h-80 w-auto shrink-0 rounded-xl border border-border" />
              ))}
            </div>
          </section>
        )}

        {details && (
          <section className="mt-10 grid gap-6 md:grid-cols-2" aria-labelledby="about-h">
            <div>
              <h2 id="about-h" className="text-xl font-semibold">About</h2>
              {details.summary && <p className="mt-2 text-sm font-medium">{details.summary}</p>}
              <p className="mt-2 whitespace-pre-line text-sm text-muted">{details.description}{details.description.length >= 700 ? '…' : ''}</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold">Monetization signals</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-muted">
                <li>Price: <span className="text-text">{details.priceText ?? (d.free ? 'Free' : 'Paid')}</span></li>
                {details.iap !== null && <li>In-app purchases: <span className="text-text">{details.iap ? `Yes${details.iapRange ? ` (${details.iapRange})` : ''}` : 'No'}</span></li>}
                {details.ads !== null && <li>Contains ads: <span className="text-text">{details.ads ? 'Yes' : 'No'}</span></li>}
                {details.contentRating && <li>Content rating: <span className="text-text">{details.contentRating}</span></li>}
                {details.version && <li>Version: <span className="text-text">{details.version}{details.updated ? ` · updated ${dateLabel(details.updated)}` : ''}</span></li>}
              </ul>
              <p className="mt-3 text-xs text-faint">
                Revenue is not public: neither Apple nor Google publishes it. We show only the public signals above and do not guess a dollar figure.
              </p>
            </div>
          </section>
        )}

        {hist && histTotal > 0 && (
          <section className="mt-10" aria-labelledby="hist-h">
            <h2 id="hist-h" className="text-xl font-semibold">Rating distribution</h2>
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

        <section className="mt-10" aria-labelledby="fb-h">
          <h2 id="fb-h" className="text-xl font-semibold">What unhappy users say</h2>
          {pain && topics.length > 0 ? (
            <>
              <p className="mt-1 text-sm text-muted">
                Share of {pain.n} recent 1–2 star reviews that mention each topic (fixed keyword rules; a review can match several topics). Only totals are shown, not the reviews.
              </p>
              <ul className="mt-4 grid gap-4 md:grid-cols-2">
                {topics.slice(0, 6).map((t) => (
                  <li key={t.topic} className="card p-4">
                    <div className="flex justify-between text-sm font-medium"><span>{TOPIC_LABEL[t.topic]}</span><span>{t.pct}%</span></div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-surface-2"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.min(100, t.pct)}%` }} /></div>
                    <p className="mt-2 text-xs text-muted">{TOPIC_ADVICE[t.topic]}</p>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="card mt-3 p-4 text-sm text-muted">Not enough recent 1–2 star reviews analysed for this app yet. Check back after the next daily update.</p>
          )}
        </section>

        <p className="mt-10 text-sm text-muted">
          Data comes from public {storeName} listings and is refreshed daily.{' '}
          {store === 'android' ? 'Install counts are Play estimates.' : 'Apple does not publish install counts, so ratings stand in for traction.'}{' '}
          <Link href={store === 'ios' ? '/rising-apps/app-store' : '/rising-apps'} className="text-accent-text underline underline-offset-2">Back to rising apps</Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}
