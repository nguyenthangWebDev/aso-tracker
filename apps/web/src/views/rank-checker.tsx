import type { Metadata } from 'next';
import { COUNTRIES } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { RankChecker } from '@/components/rank-checker';
import { IconChevronDown } from '@/components/icons';
import { SITE_NAME, siteUrl } from '@/lib/site';
import { HTML_LANG, fmt, localCountryName, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { pageMetadata } from './page-metadata';

export const RANK_CHECKER_PATH = '/keyword-rank-checker';

export function rankCheckerMetadata(lang: Locale): Metadata {
  const t = getMessages(lang).tools.rankChecker.meta;
  return pageMetadata(lang, RANK_CHECKER_PATH, t.title, fmt(t.description, { countries: COUNTRIES.length }));
}

/** Static shell (ISR); the check itself runs in the browser against /api/rank-check. */
export function RankCheckerPage({ lang }: { lang: Locale }) {
  const t = getMessages(lang).tools.rankChecker;
  const collator = new Intl.Collator(HTML_LANG[lang]);
  const countries = COUNTRIES.map((c) => ({ code: c.code, name: localCountryName(lang, c.code, c.name) })).sort((a, b) =>
    a.code === 'us' ? -1 : b.code === 'us' ? 1 : collator.compare(a.name, b.name),
  );
  const url = `${siteUrl()}${lp(lang, RANK_CHECKER_PATH)}`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: t.title,
      url,
      inLanguage: HTML_LANG[lang],
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
      provider: { '@type': 'Organization', name: SITE_NAME, url: siteUrl() },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: t.faq.items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];

  return (
    <>
      <SiteHeader active="rankChecker" lang={lang} />
      <script
        type="application/ld+json"
        // Static, server-generated JSON (no user input).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }}
      />
      <main id="main" tabIndex={-1} className="mx-auto max-w-4xl px-6 py-16">
        <div className="text-center">
          <p className="text-sm font-medium text-accent-text">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{t.title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">{fmt(t.lead, { countries: COUNTRIES.length })}</p>
        </div>

        <div className="mt-10">
          <RankChecker lang={lang} t={t} countries={countries} signup="/login" />
        </div>

        <section aria-labelledby="how" className="mt-16">
          <h2 id="how" className="text-2xl font-semibold tracking-tight">{t.how.title}</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {t.how.steps.map((s, i) => (
              <li key={s} className="card p-5 text-sm text-muted">
                <span className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 font-semibold text-accent-text">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="faq" className="mt-16">
          <h2 id="faq" className="text-2xl font-semibold tracking-tight">{t.faq.title}</h2>
          <div className="card mt-6 divide-y divide-border">
            {t.faq.items.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {f.q}
                  <IconChevronDown className="shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
