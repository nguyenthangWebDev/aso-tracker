import type { Metadata } from 'next';
import Link from 'next/link';
import { PLANS } from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { InlineText } from '@/components/prose';
import { IconBulb, IconChevronDown } from '@/components/icons';
import { SITE_NAME, siteUrl } from '@/lib/site';
import { HTML_LANG, fmt, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { pageMetadata } from './page-metadata';

export const HELP_PATH = '/help';

/** Recorded 09/12/2026 (scratchpad demo scripts). Vietnamese UI for /vi, English UI for every other locale. */
const VIDEO_UPLOADED = '2026-12-09';
const VIDEOS = [
  { file: '1-get-started', seconds: { en: 82, vi: 71 } },
  { file: '2-ranks', seconds: { en: 53, vi: 52 } },
  { file: '3-overview', seconds: { en: 75, vi: 66 } },
  { file: '4-free-tools', seconds: { en: 60, vi: 60 } },
] as const;

function videoFor(lang: Locale, i: number) {
  const v = VIDEOS[i]!;
  const vl = lang === 'vi' ? 'vi' : 'en';
  const base = `/videos/help/${vl}/${v.file}`;
  return { src: `${base}.mp4`, poster: `${base}.jpg`, seconds: v.seconds[vl] };
}

function limits() {
  const p = PLANS.free;
  return { keywords: p.maxKeywords, apps: p.maxApps, competitors: p.maxCompetitorsPerApp };
}

export function helpMetadata(lang: Locale): Metadata {
  const t = getMessages(lang).help.meta;
  return pageMetadata(lang, HELP_PATH, t.title, t.description);
}

export function HelpPage({ lang }: { lang: Locale }) {
  const t = getMessages(lang).help;
  const vars = limits();
  const base = siteUrl();
  const ld = [
    ...t.sections.map((s, i) => {
      const v = videoFor(lang, i);
      return {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: s.title,
        description: s.intro,
        inLanguage: lang === 'vi' ? 'vi' : 'en',
        thumbnailUrl: `${base}${v.poster}`,
        contentUrl: `${base}${v.src}`,
        uploadDate: VIDEO_UPLOADED,
        duration: `PT${Math.floor(v.seconds / 60)}M${v.seconds % 60}S`,
        publisher: { '@type': 'Organization', name: SITE_NAME, url: base },
      };
    }),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: HTML_LANG[lang],
      mainEntity: t.faq.items.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/\*\*/g, '') },
      })),
    },
  ];

  return (
    <>
      <SiteHeader lang={lang} />
      <script
        type="application/ld+json"
        // Static, server-generated JSON (no user input).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }}
      />
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-16">
        <header className="text-center">
          <p className="text-sm font-medium text-accent-text">{t.eyebrow}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{t.title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">{t.lead}</p>
        </header>

        <nav aria-labelledby="help-toc" className="card mx-auto mt-10 max-w-3xl p-5">
          <h2 id="help-toc" className="text-sm font-semibold text-muted">{t.onThisPage}</h2>
          <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            {t.sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex gap-2 text-accent-text hover:underline">
                  <span className="tabular-nums text-faint">{i + 1}.</span>
                  {s.title}
                </a>
              </li>
            ))}
            <li>
              <a href="#faq" className="flex gap-2 text-accent-text hover:underline">
                <span className="tabular-nums text-faint">{t.sections.length + 1}.</span>
                {t.faq.title}
              </a>
            </li>
          </ol>
        </nav>

        {t.sections.map((s, i) => {
          const v = videoFor(lang, i);
          return (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="mt-16 scroll-mt-24">
              <h2 id={`${s.id}-h`} className="flex items-baseline gap-3 text-2xl font-semibold tracking-tight">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-base text-accent-text">{i + 1}</span>
                {s.title}
              </h2>
              <p className="mt-2 text-muted">{s.intro}</p>
              <div className="mt-6 grid gap-6 lg:grid-cols-[3fr_2fr]">
                <figure>
                  <video
                    controls
                    preload="none"
                    playsInline
                    poster={v.poster}
                    width={1280}
                    height={720}
                    className="aspect-video w-full rounded-xl border border-border bg-surface"
                    aria-label={s.title}
                  >
                    <source src={v.src} type="video/mp4" />
                  </video>
                  <figcaption className="mt-2 text-xs text-faint">
                    {fmt(t.videoLength, { min: (v.seconds / 60).toFixed(1).replace(/\.0$/, '') })}
                  </figcaption>
                </figure>
                <div>
                  <ol className="space-y-3">
                    {s.steps.map((step, j) => (
                      <li key={j} className="flex gap-3 text-sm text-muted">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-semibold text-text">
                          {j + 1}
                        </span>
                        <span>
                          <InlineText text={fmt(step, vars)} />
                        </span>
                      </li>
                    ))}
                  </ol>
                  {s.tip && (
                    <aside className="mt-5 flex gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm text-muted">
                      <IconBulb className="mt-0.5 shrink-0 text-accent-text" />
                      <span>
                        <InlineText text={fmt(s.tip, vars)} />
                      </span>
                    </aside>
                  )}
                  {i === 3 && (
                    <ul className="mt-5 flex flex-wrap gap-2 text-sm">
                      <li><Link href={lp(lang, '/keyword-rank-checker')} className="btn-ghost px-3 py-1.5">{getMessages(lang).common.footer.rankChecker}</Link></li>
                      <li><Link href={lp(lang, '/top-charts')} className="btn-ghost px-3 py-1.5">{getMessages(lang).common.footer.topCharts}</Link></li>
                      <li><Link href={lp(lang, '/ideas')} className="btn-ghost px-3 py-1.5">{getMessages(lang).common.footer.ideas}</Link></li>
                      <li><Link href="/guides" hrefLang="en" className="btn-ghost px-3 py-1.5">{getMessages(lang).common.footer.guides}</Link></li>
                      <li><Link href="/compare" hrefLang="en" className="btn-ghost px-3 py-1.5">{getMessages(lang).common.footer.compare}</Link></li>
                    </ul>
                  )}
                </div>
              </div>
            </section>
          );
        })}

        <p className="mt-10 text-center text-xs text-faint">{t.videoNote}</p>

        <section id="faq" aria-labelledby="faq-h" className="mx-auto mt-16 max-w-3xl scroll-mt-24">
          <h2 id="faq-h" className="text-2xl font-semibold tracking-tight">{t.faq.title}</h2>
          <div className="card mt-6 divide-y divide-border">
            {t.faq.items.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {f.q}
                  <IconChevronDown className="shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm text-muted">
                  <InlineText text={f.a} />
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="card mx-auto mt-16 max-w-3xl p-8 text-center">
          <h2 className="text-2xl font-semibold tracking-tight">{t.cta.title}</h2>
          <p className="mt-2 text-muted">{t.cta.body}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/login" className="btn-primary px-5 py-2.5">{t.cta.start}</Link>
            <Link href={lp(lang, '/keyword-rank-checker')} className="btn-ghost px-5 py-2.5">{t.cta.checker}</Link>
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
