import Link from 'next/link';
import type { Metadata } from 'next';
import { PAIN_TOPICS } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { AppIcon } from '@/components/app-icon';
import { TOPIC_ADVICE, TOPIC_LABEL } from '@/lib/pain-copy';
import { genreLabel, getOpportunities, type OpportunityData } from '@/lib/play-apps';
import { englishPageMetadata } from './page-metadata';
import { risingAppPath } from './rising-detail';

export const OPPORTUNITIES_PATH = '/rising-apps/opportunities';
const TITLE = 'App improvement opportunities: what users hate in fast-growing new apps';
const DESCRIPTION =
  'Which problems users complain about most in 1–2 star reviews of fast-growing new Google Play and App Store apps, by category — where a better app can win.';

export function opportunitiesMetadata(): Metadata {
  return englishPageMetadata(OPPORTUNITIES_PATH, TITLE, DESCRIPTION);
}

const SHORT: Record<(typeof PAIN_TOPICS)[number], string> = {
  ads: 'Ads', subscription: 'Subs', bugs: 'Bugs', performance: 'Speed', ux: 'UX', features: 'Features', content: 'Content', login: 'Login', price: 'Price', privacy: 'Privacy', support: 'Support',
};

function Heat({ d }: { d: OpportunityData }) {
  if (d.matrix.length === 0) return null;
  return (
    <div className="card mt-4 overflow-x-auto p-0">
      <table className="w-full min-w-[720px] text-sm">
        <caption className="sr-only">Share of 1–2 star reviews mentioning each problem, by category</caption>
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted">
            <th scope="col" className="px-4 py-2 font-medium">Category</th>
            {PAIN_TOPICS.map((t) => (
              <th key={t} scope="col" className="px-2 py-2 text-right font-medium" title={TOPIC_LABEL[t]}>{SHORT[t]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {d.matrix.map((r) => (
            <tr key={r.genre} className="border-b border-border last:border-0">
              <th scope="row" className="px-4 py-2 text-left font-medium">
                {genreLabel(r.genre)}
                <span className="block text-xs font-normal text-faint">{r.n} reviews · {r.apps} apps</span>
              </th>
              {PAIN_TOPICS.map((t) => {
                const v = r.pct[t];
                const strong = v >= 25;
                return (
                  <td key={t} className={`px-2 py-2 text-right tabular-nums ${strong ? 'font-semibold text-text' : v >= 12 ? 'text-text' : 'text-faint'}`}>
                    <span className={strong ? 'rounded bg-primary/30 px-1.5 py-0.5' : v >= 12 ? 'rounded bg-primary/15 px-1.5 py-0.5' : ''}>{v}%</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Section({ d, name }: { d: OpportunityData; name: string }) {
  return (
    <section className="mt-12" aria-labelledby={`${d.store}-h`}>
      <h2 id={`${d.store}-h`} className="text-2xl font-semibold tracking-tight">{name}</h2>
      {d.top.length === 0 ? (
        <p className="card mt-4 p-5 text-sm text-muted">Not enough analysed reviews yet. The data fills in as the daily jobs run.</p>
      ) : (
        <>
          <h3 className="mt-4 text-lg font-semibold">Biggest gaps</h3>
          <ul className="mt-3 grid gap-4 md:grid-cols-2">
            {d.top.slice(0, 8).map((o) => (
              <li key={`${o.genre}-${o.topic}`} className="card p-5">
                <p className="text-xs text-muted">{genreLabel(o.genre)} · {o.n} low-star reviews · {o.apps} apps</p>
                <div className="mt-1 flex items-baseline justify-between gap-3">
                  <p className="font-semibold">{TOPIC_LABEL[o.topic]}</p>
                  <p className="text-xl font-semibold text-accent-text">{o.pct}%</p>
                </div>
                <p className="mt-2 text-sm text-muted">{TOPIC_ADVICE[o.topic]}</p>
                {o.examples.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2" aria-label="Apps with this complaint">
                    {o.examples.map((e) => (
                      <li key={e.id}>
                        <Link href={risingAppPath(d.store, e.id)} className="flex items-center gap-1.5 rounded-lg border border-border px-2 py-1 text-xs hover:bg-surface-2">
                          <AppIcon src={e.icon} name={e.name} size={18} />
                          <span className="max-w-[10rem] truncate">{e.name}</span>
                          <span className="text-muted">{e.pct}%</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <h3 className="mt-8 text-lg font-semibold">All categories</h3>
          <Heat d={d} />
        </>
      )}
    </section>
  );
}

export async function OpportunitiesPage() {
  const [play, ios] = await Promise.all([getOpportunities('android'), getOpportunities('ios')]);
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-12">
        <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Rising apps', href: '/rising-apps' }, { name: 'Opportunities', href: OPPORTUNITIES_PATH }]} />
        <div className="mt-6 max-w-3xl">
          <p className="text-sm font-medium text-accent-text">Improvement opportunities</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{TITLE}</h1>
          <p className="mt-4 text-lg text-muted">
            Fast-growing new apps show where demand is. Their 1–2 star reviews show what disappoints users. A high percentage means that complaint is common in the
            category — a better app that fixes it has a clear story.
          </p>
          <p className="mt-3 text-sm text-muted">
            Percentages are the share of recent 1–2 star reviews that mention the problem (fixed keyword rules, a review can match several problems). It is a signal for research, not a survey. Only totals are shown, never the reviews.
          </p>
        </div>
        <Section d={play} name="Google Play" />
        <Section d={ios} name="App Store" />
        <p className="mt-10 text-sm text-muted">
          See the apps behind these numbers in <Link href="/rising-apps" className="text-accent-text underline underline-offset-2">rising Google Play apps</Link> and{' '}
          <Link href="/rising-apps/app-store" className="text-accent-text underline underline-offset-2">rising App Store apps</Link>.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
