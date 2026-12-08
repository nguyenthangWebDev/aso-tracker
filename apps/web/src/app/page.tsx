import Link from 'next/link';
import { BETA, CHART_CATEGORIES, CHART_COUNTRIES, COUNTRIES, PLANS, countryFlag } from '@aso/shared';
import { SITE_NAME } from '@/lib/site';
import { TopCharts } from '@/components/top-charts';
import { parseChartSelection } from '@/lib/top-charts';
import { SiteHeader, isSignedIn } from '@/components/site-header';
import { Sparkline } from '@/components/sparkline';
import { Delta, IconBell, IconCheck, IconChevronDown, IconGlobe, IconSwords, IconTrend, IconTrophy } from '@/components/icons';
import { SiteFooter } from '@/components/site-footer';


// Illustrative series for the hero mockup (labelled as sample data in the UI).
const SAMPLE = {
  you: [38, 35, 36, 31, 27, 24, 22, 19, 17, 14, 12, 9, 7, 4],
  rival: [6, 6, 7, 6, 8, 9, 9, 11, 10, 12, 13, 12, 14, 15],
};

const STEPS = [
  { n: '1', title: 'Paste your store link', body: 'App Store or Google Play. We fetch the name, icon and developer for you.' },
  { n: '2', title: 'Add keywords & rivals', body: 'One keyword per line, any of 48 countries. Attach up to 5 competitors.' },
  { n: '3', title: 'Watch the trend', body: 'Ranks are checked every day. Charts fill in, and big moves land in your inbox.' },
];

const FAQ = [
  {
    q: 'Where do the rankings come from?',
    a: 'From the public search results of each store: the iTunes Search API for the App Store and Google Play search. We record the position of your app (top 200 on iOS, top 250 on Android) once a day. Results can differ slightly from what one person sees on their own phone.',
  },
  {
    q: 'Do I need to connect App Store Connect or Google Play Console?',
    a: 'No. You only paste a public store link, so you can also track any competitor app.',
  },
  {
    q: 'How often are ranks updated?',
    a: 'Once a day, around 01:00 UTC. New keywords show “Pending” until the next check.',
  },
  {
    q: 'Is it really free?',
    a: BETA
      ? 'Yes — everything is free during the public beta, with generous limits. We will announce any paid plans well in advance, and beta users keep a discount.'
      : 'There is a free plan with 10 keywords. Pro adds more keywords, apps and competitors.',
  },
  {
    q: 'What data do you store about me?',
    a: 'Only your email address (to sign you in and send alerts) and the apps and keywords you track. No names, phone numbers or card details — see the Privacy Policy.',
  },
];

export default async function Landing({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sel = parseChartSelection(await searchParams);
  const signedIn = await isSignedIn();
  const cta = signedIn ? { href: '/dashboard', label: 'Open dashboard' } : { href: '/login', label: "Track your app's keywords — free" };

  return (
    <>
      <SiteHeader signedIn={signedIn} active="home" />
      <script
        type="application/ld+json"
        // Static, server-generated JSON (no user input).
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              '@context': 'https://schema.org',
              '@type': 'SoftwareApplication',
              name: SITE_NAME,
              applicationCategory: 'BusinessApplication',
              operatingSystem: 'Web',
              description: 'Daily keyword rank tracking for App Store and Google Play apps, with competitors, alerts, top charts and app ideas.',
              offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
            },
          ]).replace(/</g, '\\u003c'),
        }}
      />

      <main id="main" tabIndex={-1}>
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -top-48 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.28),transparent)]" />
            <div className="absolute top-40 -right-40 h-[360px] w-[360px] rounded-full bg-[radial-gradient(closest-side,rgba(0,168,136,0.14),transparent)]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
          </div>

          <div className="relative mx-auto max-w-6xl px-6 pt-20 pb-16 text-center lg:pt-28">
            <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface/60 px-3 py-1 text-xs text-muted backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-up" aria-hidden="true" />
              {BETA ? 'Free public beta' : 'New'} · App Store & Google Play
            </p>
            <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-semibold tracking-tight sm:text-6xl">
              Know where your app ranks.{' '}
              <span className="bg-gradient-to-r from-[#60a5fa] via-[#38bdf8] to-[#34d399] bg-clip-text text-transparent">
                Every keyword, every day.
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
              Keyword rank tracking for indie developers and small studios. Follow your rankings and your competitors&apos; in 48
              countries, and get an email the morning something moves.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link href={cta.href} className="btn-primary px-6 py-3 text-base">
                {cta.label}
              </Link>
              <Link href="#top-charts" className="btn-ghost px-6 py-3 text-base">
                Browse top charts
              </Link>
            </div>
            <p className="mt-4 text-xs text-faint">No card · No SDK · No store credentials</p>

            <HeroMockup />
          </div>
        </section>

        {/* STATS STRIP */}
        <section aria-label="Coverage" className="border-y border-border/60 bg-surface/30">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 py-8 text-center sm:grid-cols-4">
            {[
              { k: 'Countries for keywords', v: COUNTRIES.length },
              { k: 'Stores', v: 2 },
              { k: 'Results scanned per keyword', v: '200–250' },
              { k: 'Top charts refreshed daily', v: CHART_COUNTRIES.length * CHART_CATEGORIES.length * 3 * 2 },
            ].map((s) => (
              <div key={s.k}>
                <dt className="text-xs text-faint">{s.k}</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">{s.v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* BENTO FEATURES */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-accent-text">Features</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Everything you need to grow organic installs</h2>
            <p className="mt-3 text-muted">Simple enough to set up in two minutes, detailed enough to act on every morning.</p>
          </div>

          <div className="mt-10 grid auto-rows-[minmax(180px,auto)] gap-4 md:grid-cols-6">
            <BentoCard className="md:col-span-4 md:row-span-2" icon={<IconTrend />} title="Daily rank history" body="Every keyword gets a 30/90-day chart, with your competitors on the same axis.">
              <div className="mt-6 flex flex-1 flex-col rounded-xl border border-border bg-bg/60 p-4">
                <div className="flex items-center justify-between text-xs text-faint">
                  <span>“habit tracker” · US</span>
                  <span>sample data</span>
                </div>
                <div className="mt-3 flex flex-1 items-center">
                  <Sparkline values={SAMPLE.you} width={420} height={140} className="h-auto w-full max-w-full" />
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-4 rounded bg-series-1" aria-hidden="true" /> Your app #4
                  </span>
                  <Delta up by={34} className="text-xs" />
                  <span className="text-faint">in 14 days</span>
                </div>
              </div>
            </BentoCard>

            <BentoCard className="md:col-span-2" icon={<IconSwords />} title="Competitors side by side" body="Attach up to 5 rival apps per app and compare ranks on the same keywords.">
              <div className="mt-4 space-y-2 text-sm">
                {[
                  { n: 'Your app', r: 4, c: 'bg-series-1' },
                  { n: 'Rival A', r: 7, c: 'bg-series-2' },
                  { n: 'Rival B', r: 12, c: 'bg-series-3' },
                ].map((x) => (
                  <div key={x.n} className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${x.c}`} aria-hidden="true" />
                    <span className="flex-1 text-muted">{x.n}</span>
                    <span className="font-semibold tabular-nums">#{x.r}</span>
                  </div>
                ))}
              </div>
            </BentoCard>

            <BentoCard className="md:col-span-2" icon={<IconBell />} title="Alerts that matter" body="One email a day, only when something moves: 5+ places, in or out of the top 10.">
              <div className="mt-4 rounded-lg border border-border bg-bg/60 p-3 text-xs">
                <p className="font-medium">Rank changes · 2 up, 1 down</p>
                <p className="mt-1.5 flex justify-between text-muted">
                  habit tracker <span className="text-up">#12 → #8</span>
                </p>
                <p className="mt-1 flex justify-between text-muted">
                  routine app <span className="text-down">#9 → #15</span>
                </p>
              </div>
            </BentoCard>

            <BentoCard className="md:col-span-3" icon={<IconGlobe />} title="48 countries" body="Track the same keyword in every market you care about.">
              <p className="mt-4 text-2xl leading-relaxed tracking-wide" aria-hidden="true">
                {COUNTRIES.slice(0, 18).map((c) => countryFlag(c.code)).join(' ')}
              </p>
            </BentoCard>

            <BentoCard className="md:col-span-3" icon={<IconTrophy />} title="App ideas & top charts" body="Scored niche opportunities for your next app, plus Top Free, Paid and Grossing charts.">
              <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
                <Link href="/ideas" className="text-accent-text hover:underline">
                  Browse app ideas →
                </Link>
                <Link href="#top-charts" className="text-accent-text hover:underline">
                  Explore the charts →
                </Link>
              </div>
            </BentoCard>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="mx-auto max-w-6xl px-6 pb-8" aria-labelledby="how-heading">
          <p className="text-sm font-medium text-accent-text">How it works</p>
          <h2 id="how-heading" className="mt-2 mb-6 text-2xl font-semibold tracking-tight">Tracking in two minutes</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="card p-6">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-sm font-semibold text-accent-text">
                  {s.n}
                </span>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <TopCharts sel={sel} />

        {/* PRICING / BETA */}
        <section id="pricing" className="mx-auto max-w-5xl scroll-mt-20 px-6 py-16">
          {BETA ? (
            <div className="relative overflow-hidden rounded-3xl border border-border-strong bg-surface p-8 sm:p-12">
              <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.3),transparent)]" />
              <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
                <div>
                  <p className="text-sm font-medium text-accent-text">Pricing</p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight">Free during the public beta</h2>
                  <p className="mt-3 text-muted">No card, no trial clock. Early users keep a discount when paid plans arrive.</p>
                  <Link href={cta.href} className="btn-primary mt-6 px-6 py-3">
                    {signedIn ? 'Open dashboard' : 'Start tracking — free'}
                  </Link>
                </div>
                <ul className="space-y-2.5 text-sm">
                  {PLANS.free.features.map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <IconCheck className="mt-0.5 shrink-0 text-up" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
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
          )}
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-6 pb-20">
          <h2 className="text-center text-3xl font-semibold tracking-tight">Questions</h2>
          <div className="mt-8 divide-y divide-border rounded-2xl border border-border bg-surface/40">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-5">
                <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <IconChevronDown className="shrink-0 text-faint transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function BentoCard({
  className = '',
  icon,
  title,
  body,
  children,
}: {
  className?: string;
  icon: React.ReactNode;
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`lift group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface p-6 hover:border-border-strong ${className}`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-accent-text">{icon}</span>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm text-secondary">{body}</p>
      {children}
    </div>
  );
}

/** Product mockup in a browser frame (sample data, labelled). */
function HeroMockup() {
  const rows = [
    { term: 'habit tracker', rank: 4, delta: 3, spark: SAMPLE.you },
    { term: 'daily routine', rank: 11, delta: -2, spark: [8, 8, 9, 9, 10, 9, 10, 11, 10, 9, 10, 11, 12, 11] },
    { term: 'streak app', rank: 7, delta: 5, spark: [19, 18, 18, 16, 15, 15, 14, 13, 12, 12, 10, 11, 9, 7] },
    { term: 'goal planner', rank: 23, delta: 14, spark: [60, 55, 52, 50, 48, 45, 44, 40, 37, 35, 31, 28, 26, 23] },
  ];
  return (
    <div className="relative mx-auto mt-16 max-w-4xl">
      <div aria-hidden="true" className="absolute -inset-x-10 -bottom-10 top-10 rounded-[40px] bg-[radial-gradient(closest-side,rgba(37,99,235,0.25),transparent)] blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-border-strong bg-surface text-left shadow-2xl shadow-black/50">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]/70" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#eab308]/70" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]/70" aria-hidden="true" />
          <span className="ml-3 flex-1 truncate rounded-md bg-bg/70 px-3 py-1 text-xs text-faint">
            {SITE_NAME.toLowerCase().replace(' ', '-')} · your app · keywords
          </span>
          <span className="hidden text-xs text-faint sm:inline">sample data</span>
        </div>
        <div className="grid grid-cols-3 gap-3 border-b border-border p-4">
          {[
            { k: 'Average rank', v: '#11' },
            { k: 'In top 10', v: '2' },
            { k: 'Moved up today', v: '3' },
          ].map((x) => (
            <div key={x.k} className="rounded-lg bg-bg/60 p-3">
              <p className="text-[11px] text-faint">{x.k}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">{x.v}</p>
            </div>
          ))}
        </div>
        <table className="w-full text-sm whitespace-nowrap">
          <thead className="text-left text-xs text-muted">
            <tr>
              <th className="px-4 py-2.5 font-medium">Keyword</th>
              <th className="px-2 py-2.5 text-right font-medium">Rank</th>
              <th className="px-2 py-2.5 text-right font-medium">Change</th>
              <th className="hidden w-[38%] px-4 py-2.5 font-medium sm:table-cell">Last 14 days</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.term} className="border-t border-border">
                <td className="px-4 py-2.5">{r.term}</td>
                <td className={`px-2 py-2.5 text-right font-semibold tabular-nums ${r.rank <= 10 ? 'text-up' : ''}`}>#{r.rank}</td>
                <td className="px-2 py-2.5 text-right">
                  <Delta up={r.delta > 0} by={Math.abs(r.delta)} />
                </td>
                <td className="hidden px-4 py-2.5 sm:table-cell">
                  <Sparkline values={r.spark} width={220} height={26} className="h-auto w-full" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
