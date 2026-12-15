import Link from 'next/link';
import type { Metadata } from 'next';
import { BETA, COUNTRIES, PLANS } from '@aso/shared';
import { SITE_NAME, siteUrl } from '@/lib/site';
import { TopCharts } from '@/components/top-charts';
import { RisingTeaser } from '@/components/rising-teaser';
import { getRisingData } from '@/lib/play-apps';
import { parseChartSelection } from '@/lib/top-charts';
import { SiteHeader } from '@/components/site-header';
import { Delta, IconCheck, IconChevronDown } from '@/components/icons';
import { SiteFooter } from '@/components/site-footer';
import { HTML_LANG, fmt, lp, type Locale } from '@/i18n/config';
import { getMessages, type Messages } from '@/i18n/messages';
import { pageMetadata } from './page-metadata';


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
  const cta = { href: '/login' };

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
        {/* HERO — one H1, primary task (rank lookup) first */}
        <section className="relative overflow-hidden border-b border-border/60">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_-15%,rgba(37,99,235,0.22),transparent_60%)]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pt-8 pb-10 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pt-12 lg:pb-12">
            <div>
              <p className="text-sm font-semibold text-accent-text">
                {BETA ? t.hero.badgeBeta : t.hero.badgeNew} · {t.hero.badgeStores}
              </p>
              <h1 className="mt-3 text-[2.1rem] leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-[3.25rem]">
                {t.hero.title}{' '}
                <span className="block text-accent-text">{t.hero.titleAccent}</span>
              </h1>
              <p className="mt-4 max-w-xl text-base text-secondary sm:text-lg">{fmt(t.hero.lead, { n: COUNTRIES.length })}</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link href={lp(lang, '/keyword-rank-checker')} className="btn-primary min-h-12 px-5 text-base">
                  {t.hero.ctaCheck}
                </Link>
                <Link href={lp(lang, '/rising-apps')} className="btn-ghost min-h-12 px-5 text-base">
                  {t.hero.ctaRising}
                </Link>
              </div>
              <p className="mt-3 text-sm text-muted">{t.hero.noteCheck}</p>
            </div>
            <HeroMockup t={t.mockup} sampleData={t.mockup.example} />
          </div>
        </section>

        {/* RISING APPS — real data, right under the hero */}
        <RisingTeaser data={rising} ios={risingIos} t={t.rising} lang={lang} />

        {/* EXPLORE — one entry per goal */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-labelledby="explore-heading">
          <h2 id="explore-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">{t.explore.title}</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {[
              { href: '/top-charts', c: t.explore.charts },
              { href: '/ideas', c: t.explore.ideas },
              { href: '/rising-apps/opportunities', c: t.explore.opportunities },
            ].map(({ href, c }) => (
              <Link key={href} href={lp(lang, href)} className="card group flex flex-col gap-2 p-5 hover:border-border-strong hover:bg-surface-2/50">
                <h3 className="text-lg font-semibold">{c.title}</h3>
                <p className="text-sm text-secondary">{c.body}</p>
                <span className="mt-auto pt-1 text-sm font-semibold text-accent-text group-hover:underline">{c.link} →</span>
              </Link>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6" aria-labelledby="how-heading">
          <p className="eyebrow">{t.how.eyebrow}</p>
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
                  <p className="eyebrow">{t.pricing.eyebrow}</p>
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
              {Object.values(PLANS).filter((p) => p.id !== 'vip').map((p) => (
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

/** Product illustration: one tracked app, three keywords (sample data, labelled). */
function HeroMockup({ t, sampleData }: { t: Messages['home']['mockup']; sampleData: string }) {
  const rows = [
    { term: 'habit tracker', rank: 4, delta: 3 },
    { term: 'daily routine', rank: 11, delta: -2 },
    { term: 'streak app', rank: 7, delta: 5 },
  ];
  return (
    <figure className="rounded-2xl border border-border-strong bg-[linear-gradient(148deg,#182a40,#131c2e_66%)] p-4 shadow-2xl shadow-black/50 sm:p-5">
      <figcaption className="flex items-center gap-3">
        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#2563eb,#06b6d4)] text-lg font-bold text-white">
          A
        </span>
        <div className="min-w-0">
          <p className="text-lg font-bold tracking-tight">{t.yourAppName}</p>
          <p className="text-sm text-muted">
            {t.appLine} · {sampleData}
          </p>
        </div>
      </figcaption>
      <dl className="mt-4 grid grid-cols-3 gap-2">
        {[
          { k: t.avgRank, v: '#7' },
          { k: t.inTop10, v: '2' },
          { k: t.movedUp, v: '2' },
        ].map((x) => (
          <div key={x.k} className="flex flex-col justify-between rounded-lg border border-border bg-bg/50 p-2.5 sm:p-3">
            <dt className="text-xs leading-tight text-muted">{x.k}</dt>
            <dd className="mt-1.5 text-xl font-bold tabular-nums">{x.v}</dd>
          </div>
        ))}
      </dl>
      <table className="mt-3 w-full text-sm">
        <thead className="text-left text-xs text-muted">
          <tr className="border-b border-border">
            <th className="py-2.5 pr-2 font-semibold">{t.keyword}</th>
            <th className="px-2 py-2.5 text-right font-semibold">{t.rank}</th>
            <th className="py-2.5 pl-2 text-right font-semibold">{t.change}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.term} className="border-b border-border last:border-b-0">
              <td className="py-2.5 pr-2 font-medium">{r.term}</td>
              <td className="px-2 py-2.5 text-right font-semibold tabular-nums">#{r.rank}</td>
              <td className="py-2.5 pl-2 text-right">
                <Delta up={r.delta > 0} by={Math.abs(r.delta)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
