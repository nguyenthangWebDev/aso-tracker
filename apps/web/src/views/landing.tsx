import Link from 'next/link';
import type { Metadata } from 'next';
import { BETA, CHART_CATEGORIES, CHART_COUNTRIES, COUNTRIES, PLANS, countryFlag } from '@aso/shared';
import { SITE_NAME, siteUrl } from '@/lib/site';
import { TopCharts } from '@/components/top-charts';
import { RisingTeaser } from '@/components/rising-teaser';
import { getRisingData } from '@/lib/play-apps';
import { parseChartSelection } from '@/lib/top-charts';
import { SiteHeader } from '@/components/site-header';
import { Sparkline } from '@/components/sparkline';
import { Delta, IconBell, IconCheck, IconChevronDown, IconGlobe, IconSwords, IconTrend, IconTrophy } from '@/components/icons';
import { SiteFooter } from '@/components/site-footer';
import { HTML_LANG, fmt, lp, type Locale } from '@/i18n/config';
import { getMessages, type Messages } from '@/i18n/messages';
import { pageMetadata } from './page-metadata';


// Illustrative series for the hero mockup (labelled as sample data in the UI).
const SAMPLE = {
  you: [38, 35, 36, 31, 27, 24, 22, 19, 17, 14, 12, 9, 7, 4],
  rival: [6, 6, 7, 6, 8, 9, 9, 11, 10, 12, 13, 12, 14, 15],
};

function faqItems(t: Messages['home']['faq']) {
  return [
    t.sources,
    t.connect,
    t.frequency,
    { q: t.free.q, a: BETA ? t.free.aBeta : fmt(t.free.a, { n: PLANS.free.maxKeywords }) },
    t.data,
  ];
}

/** Metadata for the landing page in the given language. */
export function landingMetadata(lang: Locale): Metadata {
  const t = getMessages(lang).home.meta;
  return pageMetadata(lang, '/', fmt(t.title, { site: SITE_NAME }), t.description, true);
}

export async function Landing({ lang }: { lang: Locale }) {
  const sel = parseChartSelection({});
  const [rising, risingIos] = await Promise.all([getRisingData('android'), getRisingData('ios')]);
  const m = getMessages(lang);
  const t = m.home;
  const FAQ = faqItems(t.faq);
  const STEPS = t.how.steps.map((s, i) => ({
    n: String(i + 1),
    title: s.title,
    body: fmt(s.body, { countries: COUNTRIES.length, competitors: PLANS.free.maxCompetitorsPerApp }),
  }));
  // /login is not localized (the signed-in app reads the language cookie).
  const cta = { href: '/login', label: t.hero.cta };

  return (
    <>
      <SiteHeader active="home" lang={lang} />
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
              description: t.ldDescription,
              inLanguage: HTML_LANG[lang],
              url: siteUrl() + lp(lang, '/'),
              offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'Organization',
              '@id': `${siteUrl()}/#org`,
              name: SITE_NAME,
              url: siteUrl(),
              logo: `${siteUrl()}/apple-icon`,
            },
            {
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              '@id': `${siteUrl()}/#website`,
              name: SITE_NAME,
              url: siteUrl(),
              inLanguage: HTML_LANG[lang],
              publisher: { '@id': `${siteUrl()}/#org` },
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
        {/* NEW & RISING APPS — first thing on the page */}
        <RisingTeaser data={rising} ios={risingIos} t={t.rising} lang={lang} first />

        {/* HERO */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -top-48 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.28),transparent)]" />
            <div className="absolute top-40 -right-40 h-[360px] w-[360px] rounded-full bg-[radial-gradient(closest-side,rgba(0,168,136,0.14),transparent)]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
          </div>

          <div className="relative mx-auto max-w-6xl px-6 pt-14 pb-16 text-center lg:pt-20">
            <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface/60 px-3 py-1 text-xs text-muted backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-up" aria-hidden="true" />
              {BETA ? t.hero.badgeBeta : t.hero.badgeNew} · {t.hero.badgeStores}
            </p>
            <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-semibold tracking-tight sm:text-6xl">
              {t.hero.title}{' '}
              <span className="bg-gradient-to-r from-[#60a5fa] via-[#38bdf8] to-[#34d399] bg-clip-text text-transparent">
                {t.hero.titleAccent}
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
              {fmt(t.hero.lead, { n: COUNTRIES.length })}
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link href={cta.href} className="btn-primary px-6 py-3 text-base">
                {cta.label}
              </Link>
              <Link href="#top-charts" className="btn-ghost px-6 py-3 text-base">
                {t.hero.browseCharts}
              </Link>
            </div>
            <p className="mt-4 text-xs text-faint">{t.hero.note}</p>

            <HeroMockup t={t.mockup} sampleData={t.features.sampleData} />
          </div>
        </section>

        {/* STATS STRIP */}
        <section aria-label={t.stats.label} className="border-y border-border/60 bg-surface/30">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 py-8 text-center sm:grid-cols-4">
            {[
              { k: t.stats.countries, v: COUNTRIES.length },
              { k: t.stats.stores, v: 2 },
              { k: t.stats.scanned, v: '200–250' },
              { k: t.stats.charts, v: CHART_COUNTRIES.length * CHART_CATEGORIES.length * 3 * 2 },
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
            <p className="text-sm font-medium text-accent-text">{t.features.eyebrow}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{t.features.title}</h2>
            <p className="mt-3 text-muted">{t.features.lead}</p>
          </div>

          <div className="mt-10 grid auto-rows-[minmax(180px,auto)] gap-4 md:grid-cols-6">
            <BentoCard className="md:col-span-4 md:row-span-2" icon={<IconTrend />} title={t.features.history.title} body={t.features.history.body}>
              <div className="mt-6 flex flex-1 flex-col rounded-xl border border-border bg-bg/60 p-4">
                <div className="flex items-center justify-between text-xs text-faint">
                  <span>{t.features.sampleKeyword}</span>
                  <span>{t.features.sampleData}</span>
                </div>
                <div className="mt-3 flex flex-1 items-center">
                  <Sparkline values={SAMPLE.you} width={420} height={140} className="h-auto w-full max-w-full" />
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-4 rounded bg-series-1" aria-hidden="true" /> {fmt(t.features.yourAppRank, { n: 4 })}
                  </span>
                  <Delta up by={34} className="text-xs" />
                  <span className="text-faint">{fmt(t.features.inDays, { n: 14 })}</span>
                </div>
              </div>
            </BentoCard>

            <BentoCard className="md:col-span-2" icon={<IconSwords />} title={t.features.competitors.title} body={fmt(t.features.competitors.body, { n: PLANS.free.maxCompetitorsPerApp })}>
              <div className="mt-4 space-y-2 text-sm">
                {[
                  { n: t.features.yourApp, r: 4, c: 'bg-series-1' },
                  { n: t.features.rivalA, r: 7, c: 'bg-series-2' },
                  { n: t.features.rivalB, r: 12, c: 'bg-series-3' },
                ].map((x) => (
                  <div key={x.n} className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${x.c}`} aria-hidden="true" />
                    <span className="flex-1 text-muted">{x.n}</span>
                    <span className="font-semibold tabular-nums">#{x.r}</span>
                  </div>
                ))}
              </div>
            </BentoCard>

            <BentoCard className="md:col-span-2" icon={<IconBell />} title={t.features.alerts.title} body={t.features.alerts.body}>
              <div className="mt-4 rounded-lg border border-border bg-bg/60 p-3 text-xs">
                <p className="font-medium">{t.features.alertSample}</p>
                <p className="mt-1.5 flex justify-between text-muted">
                  habit tracker <span className="text-up">#12 → #8</span>
                </p>
                <p className="mt-1 flex justify-between text-muted">
                  routine app <span className="text-down">#9 → #15</span>
                </p>
              </div>
            </BentoCard>

            <BentoCard className="md:col-span-3" icon={<IconGlobe />} title={fmt(t.features.countries.title, { n: COUNTRIES.length })} body={t.features.countries.body}>
              <p className="mt-4 text-2xl leading-relaxed tracking-wide" aria-hidden="true">
                {COUNTRIES.slice(0, 18).map((c) => countryFlag(c.code)).join(' ')}
              </p>
            </BentoCard>

            <BentoCard className="md:col-span-3" icon={<IconTrophy />} title={t.features.ideasCharts.title} body={t.features.ideasCharts.body}>
              <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium">
                <Link href={lp(lang, '/ideas')} className="text-accent-text hover:underline">
                  {t.features.browseIdeas}
                </Link>
                <Link href="#top-charts" className="text-accent-text hover:underline">
                  {t.features.exploreCharts}
                </Link>
              </div>
            </BentoCard>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="mx-auto max-w-6xl px-6 pb-8" aria-labelledby="how-heading">
          <p className="text-sm font-medium text-accent-text">{t.how.eyebrow}</p>
          <h2 id="how-heading" className="mt-2 mb-6 text-2xl font-semibold tracking-tight">{t.how.title}</h2>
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

        <TopCharts sel={sel} lang={lang} />

        {/* PRICING / BETA */}
        <section id="pricing" className="mx-auto max-w-5xl scroll-mt-20 px-6 py-16">
          {BETA ? (
            <div className="relative overflow-hidden rounded-3xl border border-border-strong bg-surface p-8 sm:p-12">
              <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.3),transparent)]" />
              <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
                <div>
                  <p className="text-sm font-medium text-accent-text">{t.pricing.eyebrow}</p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t.pricing.betaTitle}</h2>
                  <p className="mt-3 text-muted">{t.pricing.betaLead}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <Link href={cta.href} className="btn-primary px-6 py-3">
                      {t.pricing.betaCta}
                    </Link>
                    <Link href={lp(lang, '/pricing')} className="text-sm text-accent-text hover:underline">
                      {t.pricing.seeAll} →
                    </Link>
                  </div>
                </div>
                <ul className="space-y-2.5 text-sm">
                  {(t.planFeatures.free ?? PLANS.free.features).map((f) => (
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
                  <h3 className="text-lg font-semibold">{t.pricing.planNames[p.id] ?? p.name}</h3>
                  <p className="mt-4">
                    <span className="text-4xl font-semibold">${p.priceMonthlyUsd}</span>
                    <span className="text-muted">{t.pricing.perMonth}</span>
                  </p>
                  <ul className="mt-6 space-y-2 text-sm text-muted">
                    {(t.planFeatures[p.id] ?? p.features).map((f) => (
                      <li key={f} className="flex gap-2">
                        <IconCheck className="mt-0.5 shrink-0 text-up" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link href={cta.href} className={`mt-8 w-full ${p.id === 'pro' ? 'btn-primary' : 'btn-ghost'}`}>
                    {p.id === 'pro' ? t.pricing.startPro : t.pricing.startFree}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-6 pb-20">
          <h2 className="text-center text-3xl font-semibold tracking-tight">{t.faq.title}</h2>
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
      <SiteFooter lang={lang} />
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
function HeroMockup({ t, sampleData }: { t: Messages['home']['mockup']; sampleData: string }) {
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
            {SITE_NAME.toLowerCase().replace(' ', '-')} · {t.address}
          </span>
          <span className="hidden text-xs text-faint sm:inline">{sampleData}</span>
        </div>
        <div className="grid grid-cols-3 gap-3 border-b border-border p-4">
          {[
            { k: t.avgRank, v: '#11' },
            { k: t.inTop10, v: '2' },
            { k: t.movedUp, v: '3' },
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
              <th className="px-4 py-2.5 font-medium">{t.keyword}</th>
              <th className="px-2 py-2.5 text-right font-medium">{t.rank}</th>
              <th className="px-2 py-2.5 text-right font-medium">{t.change}</th>
              <th className="hidden w-[38%] px-4 py-2.5 font-medium sm:table-cell">{t.last14}</th>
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
