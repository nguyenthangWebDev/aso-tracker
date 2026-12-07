import Link from 'next/link';
import { PLANS } from '@aso/shared';
import { Logo } from '@/components/logo';
import { SITE_NAME } from '@/lib/site';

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

export default function Landing() {
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Logo /> {SITE_NAME}
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="#pricing" className="text-muted hover:text-text">Pricing</Link>
          <Link href="/login" className="text-muted hover:text-text">Sign in</Link>
          <Link href="/login" className="btn-primary">Start free</Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto max-w-4xl px-6 pt-20 pb-16 text-center">
          <p className="mb-4 inline-block rounded-full border border-border px-3 py-1 text-xs text-muted">
            For indie developers and small studios
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
            Know where your app ranks.
            <br />
            <span className="text-accent">Every keyword, every day.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
            Track keyword rankings for your apps and your competitors on the App Store and Google Play.
            See the trend, spot the drop, and get an email the morning it happens.
          </p>
          <div className="mt-10 flex justify-center gap-3">
            <Link href="/login" className="btn-primary px-6 py-3 text-base">Start free — no card</Link>
            <Link href="#pricing" className="btn-ghost px-6 py-3 text-base">See pricing</Link>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 pb-12">
          <RankPreview />
        </section>

        <section className="mx-auto grid max-w-6xl gap-4 px-6 py-16 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
            </div>
          ))}
        </section>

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
                      <span className="text-up" aria-hidden="true">✓</span> {f}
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
  ];
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-5 py-3 text-xs text-faint">
        <span>Example dashboard — sample data</span>
        <span>Updated daily</span>
      </div>
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted">
          <tr>
            <th className="px-5 py-3 font-medium">Keyword</th>
            <th className="px-3 py-3 font-medium">Country</th>
            <th className="px-3 py-3 text-right font-medium">Your app</th>
            <th className="px-3 py-3 text-right font-medium">Change</th>
            <th className="px-3 py-3 text-right font-medium">Competitor A</th>
            <th className="px-5 py-3 text-right font-medium">Competitor B</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.term} className="border-t border-border">
              <td className="px-5 py-3">{r.term}</td>
              <td className="px-3 py-3 text-muted">{r.cc}</td>
              <td className="px-3 py-3 text-right font-semibold tabular-nums">#{r.rank}</td>
              <td className={`px-3 py-3 text-right tabular-nums ${r.delta > 0 ? 'text-up' : r.delta < 0 ? 'text-down' : 'text-faint'}`}>
                {r.delta > 0 ? `▲ ${r.delta}` : r.delta < 0 ? `▼ ${-r.delta}` : '–'}
              </td>
              {r.comp.map((c, i) => (
                <td key={i} className={`py-3 text-right tabular-nums text-muted ${i === 1 ? 'px-5' : 'px-3'}`}>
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
