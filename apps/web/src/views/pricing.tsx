import Link from 'next/link';
import type { Metadata } from 'next';
import { BETA, COUNTRIES, PLANS } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { IconCheck, IconChevronDown } from '@/components/icons';
import { SITE_NAME, siteUrl } from '@/lib/site';
import { HTML_LANG, fmt, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { pageMetadata } from './page-metadata';

const PATH = '/pricing';
const HISTORY_DAYS = 90;

export function pricingMetadata(lang: Locale): Metadata {
  const t = getMessages(lang).pricing.meta;
  const description = fmt(t.description, {
    keywords: PLANS.free.maxKeywords,
    apps: PLANS.free.maxApps,
    competitors: PLANS.free.maxCompetitorsPerApp,
    countries: COUNTRIES.length,
    price: PLANS.pro.priceMonthlyUsd,
  });
  return pageMetadata(lang, PATH, t.title, description);
}

export function PricingPage({ lang }: { lang: Locale }) {
  const m = getMessages(lang);
  const t = m.pricing;
  const features = m.home.planFeatures;
  const signup = '/login';
  const faq = [t.faq.card, t.faq.betaEnd, t.faq.cancel, t.faq.payment];
  const check = (
    <>
      <IconCheck className="mx-auto text-up" />
      <span className="sr-only">✓</span>
    </>
  );
  const rows: Array<[string, React.ReactNode, React.ReactNode]> = [
    [t.compare.keywords, PLANS.free.maxKeywords, PLANS.pro.maxKeywords],
    [t.compare.apps, PLANS.free.maxApps, PLANS.pro.maxApps],
    [t.compare.competitors, PLANS.free.maxCompetitorsPerApp, PLANS.pro.maxCompetitorsPerApp],
    [t.compare.countries, COUNTRIES.length, COUNTRIES.length],
    [t.compare.checks, t.compare.daily, t.compare.daily],
    [t.compare.alerts, check, check],
    [t.compare.history, fmt(t.compare.days, { n: HISTORY_DAYS }), fmt(t.compare.days, { n: HISTORY_DAYS })],
    [t.compare.charts, check, check],
  ];

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: SITE_NAME,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: `${siteUrl()}${lp(lang, PATH)}`,
      inLanguage: HTML_LANG[lang],
      offers: [
        { '@type': 'Offer', name: t.free.name, price: 0, priceCurrency: 'USD' },
        // During the beta nothing is for sale, so only the free offer is published.
        ...(BETA ? [] : [{ '@type': 'Offer', name: t.pro.name, price: PLANS.pro.priceMonthlyUsd, priceCurrency: 'USD' }]),
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];

  return (
    <>
      <SiteHeader active="pricing" lang={lang} />
      <script
        type="application/ld+json"
        // Static, server-generated JSON (no user input).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }}
      />
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-16">
        <div className="text-center">
          <p className="text-sm font-medium text-accent-text">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{t.title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">{t.lead}</p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {/* Free */}
          <section aria-labelledby="plan-free" className="card relative flex flex-col overflow-hidden border-accent/60 p-8">
            <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.28),transparent)]" />
            <h2 id="plan-free" className="text-lg font-semibold">{BETA ? t.free.name : m.home.pricing.planNames.free}</h2>
            <p className="mt-4">
              <span className="text-5xl font-semibold tracking-tight">$0</span>
              <span className="ml-1 text-muted">{t.perMonth}</span>
            </p>
            <p className="mt-3 text-sm text-muted">{t.free.note}</p>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm">
              {(features.free ?? PLANS.free.features).map((f) => (
                <li key={f} className="flex gap-2.5">
                  <IconCheck className="mt-0.5 shrink-0 text-up" /> {f}
                </li>
              ))}
            </ul>
            <Link href={signup} className="btn-primary mt-8 w-full py-3">
              {t.free.cta}
            </Link>
          </section>

          {/* Pro */}
          <section aria-labelledby="plan-pro" aria-describedby={BETA ? 'plan-pro-note' : undefined} className="card flex flex-col p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 id="plan-pro" className="text-lg font-semibold">{t.pro.name}</h2>
              {BETA && <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-0.5 text-xs text-amber-200">{t.pro.badge}</span>}
            </div>
            <p className={`mt-4 ${BETA ? 'text-muted' : ''}`}>
              <span className={`text-5xl font-semibold tracking-tight ${BETA ? 'line-through decoration-2 decoration-faint' : ''}`}>
                ${PLANS.pro.priceMonthlyUsd}
              </span>
              <span className="ml-1 text-muted">{t.perMonth}</span>
            </p>
            {BETA ? (
              <p id="plan-pro-note" className="mt-3 rounded-lg border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-sm text-amber-100">
                {t.pro.note}
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted">{t.pro.note}</p>
            )}
            <ul className={`mt-6 flex-1 space-y-2.5 text-sm ${BETA ? 'text-muted' : ''}`}>
              {(features.pro ?? PLANS.pro.features).map((f) => (
                <li key={f} className="flex gap-2.5">
                  <IconCheck className="mt-0.5 shrink-0 text-up" /> {f}
                </li>
              ))}
            </ul>
            {BETA ? (
              <button type="button" disabled className="btn-ghost mt-8 w-full cursor-not-allowed py-3 opacity-60">
                {t.pro.cta}
              </button>
            ) : (
              <Link href="/billing" className="btn-ghost mt-8 w-full py-3">
                {t.pro.ctaPaid}
              </Link>
            )}
          </section>
        </div>

        <section aria-labelledby="compare" className="mt-20">
          <h2 id="compare" className="text-2xl font-semibold tracking-tight">{t.compare.title}</h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-surface/60 text-left text-muted">
                <tr>
                  <th scope="col" className="px-3 py-3 font-medium sm:px-5">{t.compare.feature}</th>
                  <th scope="col" className="w-20 px-2 py-3 text-center font-medium sm:w-32 sm:px-5">{BETA ? t.free.name : m.home.pricing.planNames.free}</th>
                  <th scope="col" className="w-20 px-2 py-3 text-center font-medium sm:w-32 sm:px-5">{BETA ? t.compare.proLater : t.pro.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map(([label, a, b]) => (
                  <tr key={label}>
                    <th scope="row" className="px-3 py-3 text-left font-normal text-secondary sm:px-5">{label}</th>
                    <td className="px-2 py-3 text-center tabular-nums sm:px-5">{a}</td>
                    <td className={`px-2 py-3 text-center tabular-nums sm:px-5 ${BETA ? 'text-muted opacity-70' : ''}`}>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="pricing-faq" className="mx-auto mt-20 max-w-3xl">
          <h2 id="pricing-faq" className="text-center text-2xl font-semibold tracking-tight">{t.faq.title}</h2>
          <div className="mt-8 divide-y divide-border rounded-2xl border border-border bg-surface/40">
            {faq.map((f) => (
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
