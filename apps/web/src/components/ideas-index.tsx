import Link from 'next/link';
import type { PlatformValue } from '@aso/shared';
import { SiteHeader } from './site-header';
import { SiteFooter } from './site-footer';
import { IdeasBrowser, type BrowserIdea, type IdeasBrowserStrings } from './ideas-browser';
import { loadIdeaCards, localizeReasons } from '@/lib/ideas';
import { fmt, localDate, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';

export const IDEAS_HREF: Record<PlatformValue, string> = { ios: '/ideas', android: '/ideas/google-play' };

export async function IdeasIndex({ platform, lang = 'en' }: { platform: PlatformValue; lang?: Locale }) {
  const { cards, updated } = await loadIdeaCards(platform);
  const m = getMessages(lang);
  const t = m.ideas;
  const storeName = m.common.stores[platform];
  const ideas: BrowserIdea[] = cards.map((c) => ({
    ...c,
    pitch: t.pitches[c.keyword] ?? c.pitch,
    reasons: localizeReasons(c.reasons, m),
  }));
  const strings: IdeasBrowserStrings = {
    ...t.browser,
    categories: m.common.ideaCategories,
    labels: m.common.ideaLabels,
  };
  const method = (key: 'demand' | 'newcomers' | 'quality' | 'neglect', max: number) => (
    <li>
      <strong className="text-text">
        {m.common.scoreParts[key]} ({max})
      </strong>{' '}
      — {t.method[key]}
    </li>
  );

  return (
    <>
      <SiteHeader active="ideas" lang={lang} />
      <main id="main" tabIndex={-1}>
        <section className="relative overflow-hidden border-b border-border/60">
          <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[800px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.14),transparent)]" />
          <div className="relative mx-auto max-w-6xl px-6 pt-16 pb-10">
            <p className="text-sm font-medium text-accent-text">{t.index.eyebrow}</p>
            <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">{t.index.title}</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted">
              {cards.length ? fmt(t.index.intro, { n: cards.length, store: storeName }) : fmt(t.index.introNoCount, { store: storeName })}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="flex max-w-full overflow-x-auto rounded-lg border border-border p-0.5 text-sm" role="group" aria-label={t.index.storeLabel}>
                {(['ios', 'android'] as const).map((s) => (
                  <Link
                    key={s}
                    href={lp(lang, IDEAS_HREF[s])}
                    aria-current={s === platform ? 'page' : undefined}
                    className={`rounded-md px-3 py-1.5 ${s === platform ? 'bg-surface-2 text-text' : 'text-muted hover:text-text'}`}
                  >
                    {m.common.stores[s]}
                  </Link>
                ))}
              </div>
              {updated && <span className="text-xs text-faint">{fmt(t.index.updated, { date: localDate(lang, updated) })}</span>}
            </div>
          </div>
        </section>

        <IdeasBrowser ideas={ideas} platform={platform} lang={lang} t={strings} />

        <section id="method" className="mx-auto max-w-3xl scroll-mt-20 px-6 pb-20">
          <div className="card p-6 text-sm text-muted">
            <h2 className="text-base font-semibold text-text">{t.method.title}</h2>
            <p className="mt-2">{fmt(t.method.intro, { store: storeName })}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              {method('demand', 35)}
              {method('newcomers', 25)}
              {method('quality', 20)}
              {method('neglect', 20)}
            </ul>
            <p className="mt-3">{t.method.caps}</p>
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
