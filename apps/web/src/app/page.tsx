import Link from 'next/link';
import { BETA, PLANS } from '@aso/shared';
import { Logo } from '@/components/logo';
import { SITE_NAME } from '@/lib/site';
import { TopCharts } from '@/components/top-charts';
import { parseChartSelection } from '@/lib/top-charts';
import { createClient } from '@/lib/supabase/server';
import { Delta, IconCheck } from '@/components/icons';

async function isSignedIn(): Promise<boolean> {
  try {
    const { data } = await (await createClient()).auth.getUser();
    return Boolean(data.user);
  } catch {
    return false;
  }
}

const FEATURES = [
  {
    title: 'Daily keyword ranks',
    body: 'Add the keywords you care about in any of 48 storefronts. We check your position every day — top 200 on the App Store, top 250 on Google Play.',
  },
  {
    title: 'Competitors side by side',
    body: 'Attach up to five competitor apps and see exactly where they rank on the same keywords, in one table and one chart.',
  },
  {
    title: 'Alerts that matter',
    body: 'One email a day, only when something moves: a jump of 5+ places, entering or leaving the top 10, or appearing in results at all.',
  },
  {
    title: 'Both stores, one place',
    body: 'Paste an App Store or Google Play link — we fetch the name and icon for you. No SDK, no store credentials needed.',
  },
];

export default async function Landing({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sel = parseChartSelection(await searchParams);
  const signedIn = await isSignedIn();
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border/60 bg-bg/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Logo /> {SITE_NAME}
          </Link>
          <nav className="flex items-center gap-5 text-sm">
            <Link href="#top-charts" className="hidden text-muted hover:text-text sm:inline">Top charts</Link>
            <Link href="#features" className="hidden text-muted hover:text-text sm:inline">Features</Link>
            <Link href="#pricing" className="hidden text-muted hover:text-text sm:inline">{BETA ? 'Free beta' : 'Pricing'}</Link>
            {signedIn ? (
              <Link href="/dashboard" className="btn-primary py-1.5">Open dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="text-muted hover:text-text">Sign in</Link>
                <Link href="/login" className="btn-primary py-1.5">Start free</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-border/60">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-40 h-80 bg-[radial-gradient(ellipse_at_center,rgba(51,140,237,0.18),transparent_65%)]"
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="mb-4 inline-block rounded-full border border-border px-3 py-1 text-xs text-muted">
                {BETA ? 'Free public beta · App Store & Google Play' : 'App Store & Google Play keyword tracking'}
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                Know where your app ranks.
                <br />
                <span className="text-accent-text">Every keyword, every day.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted">
                Track your keyword rankings and your competitors&apos; in 48 countries. See the trend, spot the drop, and get an
                email the morning it happens.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={signedIn ? '/dashboard' : '/login'} className="btn-primary px-6 py-3 text-base">
                  {signedIn ? 'Open dashboard' : BETA ? 'Start free — beta' : 'Start free — no card'}
                </Link>
                <Link href="#top-charts" className="btn-ghost px-6 py-3 text-base">Browse top charts</Link>
              </div>
            </div>
            <RankPreview />
          </div>
        </section>

        <TopCharts sel={sel} />

        <section id="features" className="mx-auto grid max-w-6xl scroll-mt-16 gap-4 px-6 py-16 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
            </div>
          ))}
        </section>

        {BETA ? (
          <section id="pricing" className="mx-auto max-w-3xl scroll-mt-16 px-6 py-16 text-center">
            <h2 className="text-3xl font-semibold">Free during the public beta</h2>
            <p className="mt-3 text-muted">No card, no trial clock. Sign in and start tracking today.</p>
            <div className="card mx-auto mt-10 max-w-md border-accent p-8 text-left">
              <p>
                <span className="text-4xl font-semibold">$0</span>
                <span className="text-muted"> while in beta</span>
              </p>
              <ul className="mt-6 space-y-2 text-sm text-muted">
                {PLANS.free.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <IconCheck className="mt-0.5 shrink-0 text-up" /> {f}
                  </li>
                ))}
              </ul>
              <Link href={signedIn ? '/dashboard' : '/login'} className="btn-primary mt-8 w-full">
                {signedIn ? 'Open dashboard' : 'Start tracking — free'}
              </Link>
            </div>
            <p className="mt-6 text-xs text-faint">We&apos;ll give plenty of notice before any paid plans, and beta users keep a discount.</p>
          </section>
        ) : (
        <section id="pricing" className="mx-auto max-w-4xl scroll-mt-16 px-6 py-16">
          <h2 className="text-center text-3xl font-semibold">Simple pricing</h2>
          <p className="mt-3 text-center text-muted">Priced by how many keywords you track. Cancel anytime.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {Object.values(PLANS).map((p) => (
              <div key={p.id} className={`card p-8 ${p.id === 'pro' ? 'border-accent' : ''}`}>
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-4">
                  <span className="text-4xl font-semibold">${p.priceMonthlyUsd}</span>
                  <span className="text-muted"> / month</span>
                </p>
                <ul className="mt-6 space-y-2 text-sm text-muted">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <IconCheck className="mt-0.5 shrink-0 text-up" /> {f}
                    </li>
                  ))}
                </ul>
                <Link href="/login" className={`mt-8 w-full ${p.id === 'pro' ? 'btn-primary' : 'btn-ghost'}`}>
                  {p.id === 'pro' ? 'Start with Pro' : 'Start free'}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-faint">
            Prices in USD. Taxes handled by our payment provider, Lemon Squeezy.
          </p>
        </section>
        )}
      </main>
    </>
  );
}

/** Static illustration of the keyword table (sample data, labelled as such). */
function RankPreview() {
  const rows = [
    { term: 'habit tracker', cc: 'US', rank: 4, delta: 3, comp: [7, 12] },
    { term: 'daily planner', cc: 'US', rank: 11, delta: -2, comp: [5, null] },
    { term: 'routine app', cc: 'GB', rank: 2, delta: 0, comp: [9, 31] },
    { term: 'goal tracker', cc: 'DE', rank: 38, delta: 14, comp: [22, 64] },
    { term: 'streak app', cc: 'US', rank: 7, delta: 5, comp: [3, 18] },
  ];
  return (
    <div className="card overflow-hidden shadow-2xl shadow-black/40">
      <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs text-faint">
        <span>Example dashboard — sample data</span>
        <span>Updated daily</span>
      </div>
      <table className="w-full text-sm whitespace-nowrap">
        <thead className="text-left text-xs text-muted">
          <tr>
            <th className="px-5 py-3 font-medium">Keyword</th>
            <th className="hidden px-3 py-3 font-medium sm:table-cell">Country</th>
            <th className="px-3 py-3 text-right font-medium">Your app</th>
            <th className="px-3 py-3 text-right font-medium">Change</th>
            <th className="px-3 py-3 text-right font-medium">Rival A</th>
            <th className="hidden px-5 py-3 text-right font-medium sm:table-cell">Rival B</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.term} className="border-t border-border">
              <td className="px-5 py-3">{r.term}</td>
              <td className="hidden px-3 py-3 text-muted sm:table-cell">{r.cc}</td>
              <td className="px-3 py-3 text-right font-semibold tabular-nums">#{r.rank}</td>
              <td className={`px-3 py-3 text-right tabular-nums ${r.delta > 0 ? 'text-up' : r.delta < 0 ? 'text-down' : 'text-faint'}`}>
                {r.delta === 0 ? '–' : <Delta up={r.delta > 0} by={Math.abs(r.delta)} />}
              </td>
              {r.comp.map((c, i) => (
                <td key={i} className={`py-3 text-right tabular-nums text-muted ${i === 1 ? 'hidden px-5 sm:table-cell' : 'px-3'}`}>
                  {c === null ? '—' : `#${c}`}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
