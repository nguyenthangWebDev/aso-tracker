import Link from 'next/link';
import type { PlatformValue } from '@aso/shared';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { IdeasBrowser } from './ideas-browser';
import { loadIdeaCards } from '@/lib/ideas';

export const IDEAS_HREF: Record<PlatformValue, string> = { ios: '/ideas', android: '/ideas/google-play' };

export async function IdeasIndex({ platform }: { platform: PlatformValue }) {
  const { cards, updated } = await loadIdeaCards(platform);
  const storeName = platform === 'ios' ? 'App Store' : 'Google Play';

  return (
    <>
      <SiteHeader active="ideas" />
      <main id="main" tabIndex={-1}>
        <section className="relative overflow-hidden border-b border-border/60">
          <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[800px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.14),transparent)]" />
          <div className="relative mx-auto max-w-6xl px-6 pt-16 pb-10">
            <p className="text-sm font-medium text-accent-text">For makers</p>
            <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">App ideas with real demand</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted">
              {cards.length || 'Dozens of'} indie-sized niches, scored every week from live {storeName} data: how much demand there
              is, whether new apps still break into the top 5, and how happy users are with today&apos;s options.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="flex rounded-lg border border-border p-0.5 text-sm" role="group" aria-label="Store">
                {(['ios', 'android'] as const).map((s) => (
                  <Link
                    key={s}
                    href={IDEAS_HREF[s]}
                    aria-current={s === platform ? 'page' : undefined}
                    className={`rounded-md px-3 py-1.5 ${s === platform ? 'bg-surface-2 text-text' : 'text-muted hover:text-text'}`}
                  >
                    {s === 'ios' ? 'App Store' : 'Google Play'}
                  </Link>
                ))}
              </div>
              {updated && <span className="text-xs text-faint">US storefront · updated {updated}</span>}
            </div>
          </div>
        </section>

        <IdeasBrowser ideas={cards} platform={platform} />

        <section id="method" className="mx-auto max-w-3xl scroll-mt-20 px-6 pb-20">
          <div className="card p-6 text-sm text-muted">
            <h2 className="text-base font-semibold text-text">How the score works</h2>
            <p className="mt-2">
              For each niche we look at the top 5 {storeName} results for its keyword (US storefront) and score 0–100:
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li><strong className="text-text">Demand (35)</strong> — median rating count of the top apps; 50K+ ratings is full marks.</li>
              <li><strong className="text-text">Newcomers (25)</strong> — how many top apps launched in the last 18 months.</li>
              <li><strong className="text-text">Quality gap (20)</strong> — how far the average rating is below 4.7★.</li>
              <li><strong className="text-text">Neglect (20)</strong> — top apps without an update for 12+ months.</li>
            </ul>
            <p className="mt-3">
              Small niches are capped (under 300 ratings → 30, under 1,000 → 41), so they never show as Hot. Scores are a starting point for research, not a guarantee — validate
              with your own keyword tracking before you build.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
