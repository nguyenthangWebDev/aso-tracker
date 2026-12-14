import Link from 'next/link';
import type { Metadata } from 'next';
import { compactNumber, type PainTopic, type PlatformValue } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { AppIcon } from '@/components/app-icon';
import { appStoreLink, genreLabel, getRisingData, playLink, type RisingApp } from '@/lib/play-apps';
import { englishPageMetadata } from './page-metadata';

export const RISING_PATH = '/rising-apps';
export const RISING_IOS_PATH = '/rising-apps/app-store';
const risingPath = (store: PlatformValue) => (store === 'ios' ? RISING_IOS_PATH : RISING_PATH);

const COPY = {
  android: {
    store: 'Google Play',
    title: 'Rising Google Play apps: new releases & fast growers',
    description:
      'Apps published on Google Play today and this week, the fastest-growing new apps by estimated installs per day, and what users complain about in 1–2 star reviews by category.',
    intro: 'We read the public details of every app in the daily Android top charts (8 countries, 12 categories) and keep the young ones.',
    fastSub: (n: number) => `Apps released in the last 12 months with at least 10K installs, ranked by estimated installs per day since release (${n} apps qualify).`,
    footnote: 'Install counts are Play\'s estimates, not exact figures; "per day" divides them by the days since the listed release date.',
  },
  ios: {
    store: 'App Store',
    title: 'Rising App Store apps: new releases & fast growers',
    description:
      'Apps released on the App Store today and this week, the fastest-growing new apps by ratings per day, and what users complain about in 1–2 star reviews by category.',
    intro: 'We read the public details of every app in the daily App Store top charts (8 countries, 12 categories) and keep the young ones.',
    fastSub: (n: number) => `Apps released in the last 12 months with at least 100 ratings, ranked by ratings per day since release (${n} apps qualify). Apple does not publish install counts, so ratings are the traction signal.`,
    footnote: 'Rating counts come from the US-style iTunes lookup of each app; "per day" divides them by the days since the release date.',
  },
} as const;

export function risingMetadata(store: PlatformValue = 'android'): Metadata {
  return englishPageMetadata(risingPath(store), COPY[store].title, COPY[store].description);
}

const TOPIC_LABEL: Record<PainTopic, string> = {
  ads: 'Ads',
  subscription: 'Subscriptions & trials',
  bugs: 'Bugs & crashes',
  login: 'Login & accounts',
  price: 'Price & value',
  privacy: 'Privacy & data',
  support: 'Support & refunds',
};

const dateLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function AppRow({ a, metric, store }: { a: RisingApp; metric: string; store: PlatformValue }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <AppIcon src={a.icon} name={a.name} size={40} />
      <div className="min-w-0 flex-1">
        <a href={store === 'ios' ? appStoreLink(a.id) : playLink(a.id)} target="_blank" rel="noopener nofollow" className="block truncate font-medium hover:underline">
          {a.name}
        </a>
        <p className="truncate text-xs text-muted">
          {a.genre ? `${genreLabel(a.genre)} · ` : ''}released {dateLabel(a.released)}
          {a.developer ? ` · ${a.developer}` : ''}
        </p>
      </div>
      <span className="shrink-0 text-right text-sm font-medium text-accent-text">{metric}</span>
    </li>
  );
}

export async function RisingPage({ store = 'android' }: { store?: PlatformValue }) {
  const c = COPY[store];
  const data = await getRisingData(store);
  const unit = store === 'ios' ? 'ratings' : 'installs';
  const fresh = data.publishedToday.length > 0 ? data.publishedToday : data.recent;
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-12">
        <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Rising apps', href: RISING_PATH }, ...(store === 'ios' ? [{ name: 'App Store', href: RISING_IOS_PATH }] : [])]} />
        <div className="mt-6 max-w-3xl">
          <p className="text-sm font-medium text-accent-text">{c.store} radar</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{c.title}</h1>
          <nav aria-label="Store" className="mt-4 flex gap-2">
            {(['android', 'ios'] as const).map((st) => (
              <Link key={st} href={risingPath(st)} aria-current={st === store ? 'page' : undefined} className={`rounded-lg border px-3 py-1.5 text-sm ${st === store ? 'border-primary bg-primary/20 text-text' : 'border-border text-muted hover:text-text'}`}>
                {COPY[st].store}
              </Link>
            ))}
          </nav>
          <p className="mt-4 text-lg text-muted">
            {c.intro}
            {' '}Updated daily — last data {dateLabel(data.today)}.
          </p>
        </div>

        <section className="mt-10" aria-labelledby="fresh-h">
          <h2 id="fresh-h" className="text-2xl font-semibold tracking-tight">
            {data.publishedToday.length > 0 ? 'Published today' : 'Published in the last 7 days'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            Brand-new apps only show up here once they enter a top chart, so this list is a sample, not every release.
          </p>
          {fresh.length === 0 ? (
            <p className="card mt-4 p-5 text-sm text-muted">No newly published app has reached the charts yet. Check back tomorrow.</p>
          ) : (
            <ul className="card mt-4 divide-y divide-border px-5">
              {fresh.map((a) => (
                <AppRow key={a.id} a={a} store={store} metric={store === 'ios' ? `${compactNumber(a.installs)} ratings` : `${compactNumber(a.installs)}+ installs`} />
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12" aria-labelledby="fast-h">
          <h2 id="fast-h" className="text-2xl font-semibold tracking-tight">Fastest-growing new apps</h2>
          <p className="mt-1 text-sm text-muted">{c.fastSub(data.total)}</p>
          <ol className="card mt-4 divide-y divide-border px-5">
            {data.fastest.map((a) => (
              <AppRow key={a.id} a={a} store={store} metric={`${compactNumber(a.perDay)}/day · ${compactNumber(a.installs)}${store === 'ios' ? '' : '+'} ${unit === 'ratings' ? 'ratings ' : ''}in ${a.ageDays || 1}d`} />
            ))}
          </ol>
        </section>

        {data.pain.length > 0 && (
          <section className="mt-12" aria-labelledby="pain-h">
            <h2 id="pain-h" className="text-2xl font-semibold tracking-tight">What users complain about</h2>
            <p className="mt-1 text-sm text-muted">
              Share of recent 1–2 star reviews that mention each topic, across the fastest-growing new apps in a category. Matched with fixed keyword rules, so treat it as a signal, not a survey. Only totals are shown.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {data.pain.map((g) => (
                <div key={g.genre} className="card p-5">
                  <h3 className="font-semibold">{genreLabel(g.genre)}</h3>
                  <p className="text-xs text-muted">{g.n} low-star reviews · {g.apps} apps</p>
                  <ul className="mt-3 space-y-2">
                    {g.topics.slice(0, 4).map((t) => (
                      <li key={t.topic} className="text-sm">
                        <div className="flex justify-between"><span>{TOPIC_LABEL[t.topic]}</span><span className="text-muted">{t.pct}%</span></div>
                        <div className="mt-1 h-1.5 rounded-full bg-surface-2"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.min(100, t.pct)}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        <p className="mt-10 text-sm text-muted">
          Data comes from public {c.store} listings. {c.footnote}
          Want to track how your own app ranks? <Link href="/dashboard" className="text-accent-text underline underline-offset-2">Start free</Link>.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
