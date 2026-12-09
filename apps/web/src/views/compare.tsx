import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Prose } from '@/components/prose';
import { IconCheck, IconExternal } from '@/components/icons';
import { COMPARE_CHECKED, COMPETITORS, type Competitor } from '@/content/compare';
import { SITE_NAME, siteUrl } from '@/lib/site';
import { englishPageMetadata } from './page-metadata';

export const COMPARE_PATH = '/compare';
const comparePath = (slug: string) => `${COMPARE_PATH}/${slug}`;
const HUB_TITLE = `${SITE_NAME} vs other ASO tools`;
const HUB_DESCRIPTION =
  'Honest comparisons of AppRank with Appfigures, AppTweak, Sensor Tower and Astro: what each tool is for, pricing model and when to pick which.';

const ROWS: Array<[keyof Competitor['facts'], string]> = [
  ['stores', 'Stores'],
  ['runsIn', 'Runs in'],
  ['freeTracking', 'Free keyword tracking'],
  ['price', 'Price'],
  ['focus', 'Main focus'],
];

export function compareHubMetadata(): Metadata {
  return englishPageMetadata(COMPARE_PATH, HUB_TITLE, HUB_DESCRIPTION);
}

export function compareMetadata(c: Competitor): Metadata {
  return englishPageMetadata(
    comparePath(c.slug),
    `${SITE_NAME} vs ${c.name}: which keyword tracker fits you?`,
    `${SITE_NAME} vs ${c.name} compared: stores, pricing model, keyword tracking and when each tool is the better choice for app developers.`,
  );
}

function Disclaimer({ c }: { c?: Competitor }) {
  return (
    <p className="mt-10 border-t border-border pt-6 text-xs leading-relaxed text-faint">
      Information about {c ? c.name : 'other tools'} comes from public websites and independent reviews, checked {COMPARE_CHECKED}. Prices and
      features change; please check{' '}
      {c ? (
        <a href={c.pricingUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2 hover:text-text">
          {c.name}’s own site
        </a>
      ) : (
        'each vendor’s own site'
      )}{' '}
      before deciding. Product names are trademarks of their owners; {SITE_NAME} is not affiliated with them.
    </p>
  );
}

export function CompareHubPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-12">
        <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Compare', href: COMPARE_PATH }]} />
        <div className="mt-6 max-w-3xl">
          <p className="text-sm font-medium text-accent-text">Compare</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{HUB_TITLE}</h1>
          <p className="mt-4 text-lg text-muted">
            {SITE_NAME} is a focused keyword rank tracker for indie developers. Here’s how it compares with popular ASO and app intelligence tools,
            including when one of them is the better choice.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {COMPETITORS.map((c) => (
            <Link key={c.slug} href={comparePath(c.slug)} className="card lift flex flex-col p-6">
              <h2 className="text-lg font-semibold text-text">
                {SITE_NAME} vs {c.name}
              </h2>
              <p className="mt-2 flex-1 text-sm text-muted">{c.summary}</p>
              <p className="mt-4 text-xs text-faint">{c.facts.stores[1]} · {c.facts.price[1]}</p>
            </Link>
          ))}
        </div>
        <p className="mt-10 text-sm text-muted">
          New to ASO? Start with the <Link href="/guides" className="text-accent-text underline underline-offset-2">guides</Link>.
        </p>
        <Disclaimer />
      </main>
      <SiteFooter />
    </>
  );
}

function ChoiceList({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="card p-6">
      <h2 className="font-semibold text-text">{title}</h2>
      <ul className="mt-4 space-y-3 text-sm text-muted">
        {items.map((it) => (
          <li key={it} className="flex gap-2.5">
            <IconCheck className="mt-0.5 shrink-0 text-up" /> {it}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ComparePage({ competitor: c }: { competitor: Competitor }) {
  const others = COMPETITORS.filter((x) => x.slug !== c.slug);
  return (
    <>
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(compareJsonLd(c)).replace(/</g, '\\u003c') }} />
      <main id="main" tabIndex={-1} className="mx-auto max-w-4xl px-6 py-12">
        <Breadcrumbs
          items={[
            { name: 'Home', href: '/' },
            { name: 'Compare', href: COMPARE_PATH },
            { name: `${SITE_NAME} vs ${c.name}`, href: comparePath(c.slug) },
          ]}
        />
        <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
          {SITE_NAME} vs {c.name}
        </h1>
        <p className="mt-4 text-lg text-muted">
          <strong className="font-semibold text-text">{c.name}</strong>: {c.summary}{' '}
          <strong className="font-semibold text-text">{SITE_NAME}</strong>: a focused, web-based keyword rank tracker for the App Store and Google
          Play, with competitor comparison and email alerts.
        </p>

        <div className="card mt-10 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <caption className="sr-only">
              {SITE_NAME} and {c.name} at a glance
            </caption>
            <thead className="bg-surface-2 text-xs text-muted">
              <tr>
                <th scope="col" className="w-40 px-4 py-3 font-medium"><span className="sr-only">Feature</span></th>
                <th scope="col" className="px-4 py-3 font-medium text-text">{SITE_NAME}</th>
                <th scope="col" className="px-4 py-3 font-medium">{c.name}</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([k, label]) => (
                <tr key={k} className="border-t border-border align-top">
                  <th scope="row" className="px-4 py-3 font-medium text-muted">{label}</th>
                  <td className="px-4 py-3 text-text">{c.facts[k][0]}</td>
                  <td className="px-4 py-3 text-muted">{c.facts[k][1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <ChoiceList title={`Choose ${c.name} if…`} items={c.chooseThem} />
          <ChoiceList title={`Choose ${SITE_NAME} if…`} items={c.chooseUs} />
        </div>

        <div className="mt-6">
          <Prose blocks={c.body} nofollow />
        </div>

        <aside className="card mt-12 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-text">Try {SITE_NAME} free</h2>
            <p className="mt-1 text-sm text-muted">Add your app, pick your keywords and competitors, and get daily ranks from tomorrow.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/keyword-rank-checker" className="btn-ghost px-4 py-2.5">Free rank checker</Link>
            <Link href="/login" className="btn-primary px-5 py-2.5">Start free</Link>
          </div>
        </aside>

        <section aria-labelledby="more" className="mt-12">
          <h2 id="more" className="text-lg font-semibold">More comparisons</h2>
          <ul className="mt-4 flex flex-wrap gap-3 text-sm">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={comparePath(o.slug)} className="btn-ghost px-3 py-2">{SITE_NAME} vs {o.name}</Link>
              </li>
            ))}
            <li>
              <a href={c.site} target="_blank" rel="noopener noreferrer nofollow" className="btn-ghost px-3 py-2">
                {c.name} website <IconExternal />
              </a>
            </li>
          </ul>
        </section>
        <Disclaimer c={c} />
      </main>
      <SiteFooter />
    </>
  );
}

export function compareJsonLd(c: Competitor) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${SITE_NAME} vs ${c.name}`,
    url: `${siteUrl()}${comparePath(c.slug)}`,
    inLanguage: 'en',
    about: [
      { '@type': 'SoftwareApplication', name: SITE_NAME, url: siteUrl(), applicationCategory: 'BusinessApplication' },
      { '@type': 'SoftwareApplication', name: c.name, url: c.site, applicationCategory: 'BusinessApplication' },
    ],
  };
}
