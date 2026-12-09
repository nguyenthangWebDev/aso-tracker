import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Prose } from '@/components/prose';
import { IconSearch } from '@/components/icons';
import { GUIDES, type Guide } from '@/content/guides';
import { readingMinutes, tableOfContents } from '@/lib/prose';
import { OG_IMAGE, SITE_NAME, siteUrl } from '@/lib/site';
import { englishPageMetadata } from './page-metadata';

export const GUIDES_PATH = '/guides';
const guidePath = (slug: string) => `${GUIDES_PATH}/${slug}`;
const HUB_TITLE = 'ASO guides for indie app developers';
const HUB_DESCRIPTION =
  'Practical App Store and Google Play optimization guides: choosing keywords, the App Store keyword field, rank tracking and fixing ranking drops.';

function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function ld(data: unknown) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function guidesHubMetadata(): Metadata {
  return englishPageMetadata(GUIDES_PATH, HUB_TITLE, HUB_DESCRIPTION);
}

export function guideMetadata(g: Guide): Metadata {
  return englishPageMetadata(guidePath(g.slug), g.title, g.description, 'article');
}

function GuideCard({ g }: { g: Guide }) {
  return (
    <Link href={guidePath(g.slug)} className="card lift flex flex-col p-6">
      <h3 className="text-lg font-semibold text-text">{g.title}</h3>
      <p className="mt-2 flex-1 text-sm text-muted">{g.description}</p>
      <p className="mt-4 text-xs text-faint">{readingMinutes(g.body)} min read</p>
    </Link>
  );
}

function ToolCta() {
  return (
    <aside className="card mt-12 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-semibold text-text">Where does your app rank today?</h2>
        <p className="mt-1 text-sm text-muted">Check any keyword in 48 countries with the free App Store rank checker. No sign-up.</p>
      </div>
      <Link href="/keyword-rank-checker" className="btn-primary shrink-0 px-5 py-2.5">
        <IconSearch /> Check a keyword
      </Link>
    </aside>
  );
}

export function GuidesHubPage() {
  return (
    <>
      <SiteHeader />
      {ld({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: HUB_TITLE,
        description: HUB_DESCRIPTION,
        url: `${siteUrl()}${GUIDES_PATH}`,
        hasPart: GUIDES.map((g) => ({ '@type': 'Article', headline: g.title, url: `${siteUrl()}${guidePath(g.slug)}` })),
      })}
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-12">
        <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Guides', href: GUIDES_PATH }]} />
        <div className="mt-6 max-w-3xl">
          <p className="text-sm font-medium text-accent-text">Guides</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{HUB_TITLE}</h1>
          <p className="mt-4 text-lg text-muted">
            Short, practical guides to get found in App Store and Google Play search. Written for developers who do their own marketing.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {GUIDES.map((g) => (
            <GuideCard key={g.slug} g={g} />
          ))}
        </div>
        <p className="mt-10 text-sm text-muted">
          Comparing tools? See <Link href="/compare" className="text-accent-text underline underline-offset-2">how AppRank compares</Link> with other ASO tools.
        </p>
        <ToolCta />
      </main>
      <SiteFooter />
    </>
  );
}

export function GuidePage({ guide: g }: { guide: Guide }) {
  const toc = tableOfContents(g.body);
  const url = `${siteUrl()}${guidePath(g.slug)}`;
  const related = g.related.map((s) => GUIDES.find((x) => x.slug === s)).filter((x): x is Guide => Boolean(x));
  return (
    <>
      <SiteHeader />
      {ld({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: g.title,
        description: g.description,
        datePublished: g.published,
        dateModified: g.updated,
        mainEntityOfPage: url,
        url,
        image: `${siteUrl()}${OG_IMAGE.url}`,
        inLanguage: 'en',
        author: { '@type': 'Organization', name: SITE_NAME, url: siteUrl() },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: siteUrl() },
      })}
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-6 py-12">
        <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Guides', href: GUIDES_PATH }, { name: g.title, href: guidePath(g.slug) }]} />
        <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px]">
          <article className="min-w-0 max-w-3xl">
            <header>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{g.title}</h1>
              <p className="mt-3 text-sm text-faint">
                Updated <time dateTime={g.updated}>{longDate(g.updated)}</time> · {readingMinutes(g.body)} min read
              </p>
              <p className="mt-6 text-lg leading-relaxed text-text">{g.intro}</p>
            </header>
            {toc.length > 2 && (
              <details className="card mt-8 px-5 py-4 lg:hidden">
                <summary className="cursor-pointer font-medium">On this page</summary>
                <ol className="mt-3 space-y-2 text-sm">
                  {toc.map((h) => (
                    <li key={h.id}><a href={`#${h.id}`} className="text-muted hover:text-text">{h.text}</a></li>
                  ))}
                </ol>
              </details>
            )}
            <div className="mt-4">
              <Prose blocks={g.body} />
            </div>
            <ToolCta />
          </article>
          {toc.length > 2 && (
            <nav aria-label="On this page" className="hidden lg:block">
              <div className="sticky top-24">
                <p className="text-xs font-semibold tracking-wide text-faint uppercase">On this page</p>
                <ol className="mt-3 space-y-2 border-l border-border text-sm">
                  {toc.map((h) => (
                    <li key={h.id}><a href={`#${h.id}`} className="-ml-px block border-l border-transparent pl-3 text-muted hover:border-accent hover:text-text">{h.text}</a></li>
                  ))}
                </ol>
              </div>
            </nav>
          )}
        </div>
        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-16">
            <h2 id="related" className="text-xl font-semibold">Related guides</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {related.map((r) => (
                <GuideCard key={r.slug} g={r} />
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
