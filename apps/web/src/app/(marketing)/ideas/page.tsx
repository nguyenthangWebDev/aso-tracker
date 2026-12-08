import Link from 'next/link';
import type { Metadata } from 'next';
import { IDEA_CATEGORIES, ideaLabel, storeUrl, type AppIdeaRow, type PlatformValue } from '@aso/shared';
import { createPublicClient } from '@/lib/supabase/public';
import { SiteHeader, isSignedIn } from '@/components/site-header';
import { AppIcon } from '@/components/app-icon';
import { IconAlert, IconCheck, IconExternal } from '@/components/icons';

export const metadata: Metadata = {
  title: 'App ideas with real demand',
  description:
    'Scored app ideas for indie developers: niches on the App Store and Google Play with proven demand, weak competitors and room for newcomers. Updated weekly.',
};

type SP = Promise<Record<string, string | string[] | undefined>>;

const TONE: Record<ReturnType<typeof ideaLabel>['tone'], { ring: string; badge: string }> = {
  hot: { ring: '#22c55e', badge: 'bg-up/15 text-up' },
  good: { ring: '#60a5fa', badge: 'bg-primary/20 text-accent-text' },
  fair: { ring: '#f59e0b', badge: 'bg-[#f59e0b]/15 text-[#fbbf24]' },
  hard: { ring: '#64748b', badge: 'bg-surface-2 text-muted' },
};

const fmt = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n));
const year = (d: string | null) => (d ? new Date(d).getUTCFullYear() : null);
const ACRONYMS: Record<string, string> = { ai: 'AI', pdf: 'PDF', qr: 'QR', gif: 'GIF' };
const title = (k: string) => k.split(' ').map((w) => ACRONYMS[w] ?? w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

async function loadIdeas(platform: PlatformValue): Promise<AppIdeaRow[]> {
  try {
    const { data } = await createPublicClient()
      .from('app_ideas')
      .select('*')
      .eq('platform', platform)
      .eq('country', 'us')
      .order('score', { ascending: false })
      .limit(200);
    return data ?? [];
  } catch {
    return [];
  }
}

function ScoreRing({ score, color }: { score: number; color: string }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-14 w-14 shrink-0" role="img" aria-label={`Opportunity score ${score} out of 100`}>
      <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90" aria-hidden="true">
        <circle cx="28" cy="28" r={r} fill="none" stroke="#1e293b" strokeWidth="5" />
        <circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${(score / 100) * c} ${c}`} />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-sm font-semibold tabular-nums">{score}</span>
        <span className="mt-0.5 text-[9px] text-faint">/100</span>
      </span>
    </div>
  );
}

export default async function IdeasPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const platform: PlatformValue = sp.store === 'android' ? 'android' : 'ios';
  const cat = typeof sp.cat === 'string' && (IDEA_CATEGORIES as readonly string[]).includes(sp.cat) ? sp.cat : 'all';
  const [signedIn, all] = await Promise.all([isSignedIn(), loadIdeas(platform)]);
  const filtered = cat === 'all' ? all : all.filter((i) => i.category === cat);
  const showAll = sp.all === '1';
  const ideas = showAll ? filtered : filtered.slice(0, 12);
  const updated = all[0]?.checked_on;
  const href = (o: { store?: PlatformValue; cat?: string }) => {
    const p = new URLSearchParams({ store: o.store ?? platform });
    const c = o.cat ?? cat;
    if (c !== 'all') p.set('cat', c);
    return `/ideas?${p}`;
  };
  const storeName = platform === 'ios' ? 'App Store' : 'Google Play';

  return (
    <>
      <SiteHeader signedIn={signedIn} active="ideas" />
      <main id="main" tabIndex={-1}>
        <section className="relative overflow-hidden border-b border-border/60">
          <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[800px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.14),transparent)]" />
          <div className="relative mx-auto max-w-6xl px-6 pt-16 pb-12">
            <p className="text-sm font-medium text-accent-text">For makers</p>
            <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">App ideas with real demand</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted">
              {all.length || 'Dozens of'} indie-sized niches, scored every week from live {storeName} data: how much demand there
              is, whether new apps still break into the top 5, and how happy users are with today&apos;s options.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="flex rounded-lg border border-border p-0.5 text-sm" role="group" aria-label="Store">
                {(['ios', 'android'] as const).map((s) => (
                  <Link
                    key={s}
                    href={href({ store: s })}
                    scroll={false}
                    aria-current={s === platform ? 'true' : undefined}
                    className={`rounded-md px-3 py-1.5 ${s === platform ? 'bg-surface-2 text-text' : 'text-muted hover:text-text'}`}
                  >
                    {s === 'ios' ? 'App Store' : 'Google Play'}
                  </Link>
                ))}
              </div>
              {updated && <span className="text-xs text-faint">US storefront · updated {updated}</span>}
            </div>
            <nav aria-label="Category" className="-mx-6 mt-4 overflow-x-auto px-6 pb-1">
              <ul className="flex gap-2">
                {['all', ...IDEA_CATEGORIES].map((c) => (
                  <li key={c}>
                    <Link
                      href={href({ cat: c })}
                      scroll={false}
                      aria-current={c === cat ? 'true' : undefined}
                      className={`block rounded-full border px-3 py-1 text-sm whitespace-nowrap ${
                        c === cat ? 'border-accent bg-accent/15 text-text' : 'border-border text-muted hover:border-faint hover:text-text'
                      }`}
                    >
                      {c === 'all' ? 'All' : c}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-10" aria-label="Ideas">
          {ideas.length === 0 ? (
            <div className="card p-12 text-center text-muted">Ideas are being collected — check back shortly.</div>
          ) : (
            <ol className="grid gap-4 md:grid-cols-2">
              {ideas.map((idea, i) => {
                const label = ideaLabel(idea.score);
                const tone = TONE[label.tone];
                return (
                  <li key={idea.id} className="lift flex flex-col rounded-2xl border border-border bg-surface p-5 hover:border-border-strong">
                    <div className="flex items-start gap-4">
                      <ScoreRing score={idea.score} color={tone.ring} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs text-faint">#{i + 1}</span>
                          <h2 className="text-lg font-semibold">{title(idea.keyword)}</h2>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone.badge}`}>{label.label}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-faint">{idea.category}</p>
                        <p className="mt-2 text-sm text-secondary">{idea.pitch}</p>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-1.5 text-sm">
                      {idea.metrics.reasons.map((r) => {
                        const negative = /entrenched|well rated|Small niche/.test(r);
                        return (
                          <li key={r} className="flex gap-2 text-muted">
                            {negative ? <IconAlert className="mt-0.5 shrink-0 text-[#fbbf24]" /> : <IconCheck className="mt-0.5 shrink-0 text-up" />}
                            <span>{r}</span>
                          </li>
                        );
                      })}
                    </ul>

                    <details className="group mt-4 rounded-xl border border-border bg-bg/40">
                      <summary className="flex min-h-10 list-none items-center justify-between px-3 text-sm text-muted hover:text-text [&::-webkit-details-marker]:hidden">
                        <span className="flex items-center gap-2">
                          <span className="flex -space-x-2" aria-hidden="true">
                            {idea.top_apps.slice(0, 5).map((a) => (
                              <span key={a.id} className="rounded-[22%] ring-2 ring-bg">
                                <AppIcon src={a.icon} name={a.name} size={22} />
                              </span>
                            ))}
                          </span>
                          Top {idea.top_apps.length} competitors<span className="sr-only"> for {idea.keyword}</span>
                        </span>
                        <span className="text-xs group-open:hidden">Show</span>
                        <span className="hidden text-xs group-open:inline">Hide</span>
                      </summary>
                      <ul className="divide-y divide-border border-t border-border">
                        {idea.top_apps.map((a) => (
                          <li key={a.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                            <AppIcon src={a.icon} name={a.name} size={28} />
                            <div className="min-w-0 flex-1">
                              <a
                                href={storeUrl(platform, a.id, 'us')}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex max-w-full items-center gap-1 truncate font-medium hover:text-accent-text"
                              >
                                <span className="truncate">{a.name}</span> <IconExternal className="shrink-0" />
                              </a>
                              <p className="truncate text-xs text-faint">
                                {a.developer}
                                {year(a.released) && ` · since ${year(a.released)}`}
                              </p>
                            </div>
                            <span className="text-right text-xs text-muted tabular-nums">
                              {a.rating ? `${a.rating.toFixed(1)}★` : '—'}
                              <br />
                              {fmt(a.ratingCount)} ratings
                            </span>
                          </li>
                        ))}
                      </ul>
                    </details>

                    <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
                      <Link href={signedIn ? '/dashboard' : `/login?next=${encodeURIComponent('/dashboard')}`} className="btn-ghost py-1.5 text-xs">
                        Track “{idea.keyword}” rankings
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          {!showAll && filtered.length > ideas.length && (
            <div className="mt-6 text-center">
              <Link href={`${href({})}&all=1`} scroll={false} className="btn-ghost">
                Show all {filtered.length} ideas
              </Link>
            </div>
          )}
        </section>

        <section className="mx-auto max-w-3xl px-6 pb-20">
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
    </>
  );
}
