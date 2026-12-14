import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  analyzeIdea,
  type IdeaAnalysis,
  IDEA_SEEDS,
  ideaLabel,
  ideaPath,
  ideaSlug,
  keywordTitle,
  scoreParts,
  storeFromSlug,
  storeUrl,
  type AppIdeaRow,
  type PlatformValue,
} from '@aso/shared';
import { SiteHeader } from '@/components/site-header';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { AppIcon } from '@/components/app-icon';
import { IconAlert, IconCheck, IconExternal } from '@/components/icons';
import { IDEAS_HREF } from '@/components/ideas-index';
import { SiteFooter } from '@/components/site-footer';
import { createPublicClient } from '@/lib/supabase/public';
import { localizeReasons } from '@/lib/ideas';
import { appsWithPage } from '@/lib/play-apps';
import { risingAppPath } from './rising-detail';
import { siteUrl } from '@/lib/site';
import { HTML_LANG, INTL_LOCALE, fmt, localDate, lp, type Locale } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { pageMetadata } from './page-metadata';
import { NOINDEX_FOLLOW, ideaIndexable, indexedAlternates } from '@/lib/seo-index';

export type IdeaParams = { store: string; slug: string };

const TONE = { hot: 'text-up', good: 'text-accent-text', fair: 'text-[#fbbf24]', hard: 'text-muted' } as const;

function compact(lang: Locale, n: number): string {
  return new Intl.NumberFormat(INTL_LOCALE[lang], { notation: 'compact', maximumFractionDigits: n >= 1e6 ? 1 : 0 }).format(n);
}

function monthYear(lang: Locale, d: string | null): string {
  return d ? new Date(d).toLocaleDateString(INTL_LOCALE[lang], { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—';
}

function resolve(p: IdeaParams) {
  const platform = storeFromSlug(p.store);
  const seed = IDEA_SEEDS.find((s) => ideaSlug(s.keyword) === p.slug);
  return platform && seed ? { platform, seed } : null;
}

/** Throws on DB errors so ISR keeps the last good page. */
async function load(platform: PlatformValue, keyword: string, category: string) {
  const db = createPublicClient();
  const [{ data: rows, error: e1 }, { data: related, error: e2 }] = await Promise.all([
    db.from('app_ideas').select('*').eq('country', 'us').eq('keyword', keyword),
    db
      .from('app_ideas')
      .select('keyword, score, platform, pitch')
      .eq('country', 'us')
      .eq('platform', platform)
      .eq('category', category)
      .neq('keyword', keyword)
      .order('score', { ascending: false })
      .limit(4),
  ]);
  if (e1 || e2) throw new Error(`app_ideas: ${(e1 ?? e2)!.message}`);
  const all = (rows ?? []) as AppIdeaRow[];
  return { idea: all.find((r) => r.platform === platform) ?? null, other: all.find((r) => r.platform !== platform) ?? null, related: related ?? [] };
}

export function ideaMetadata(lang: Locale, params: IdeaParams): Metadata {
  const t = getMessages(lang);
  const r = resolve(params);
  if (!r) return { title: t.ideas.meta.ideaFallbackTitle };
  const store = t.common.stores[r.platform];
  const title = fmt(t.ideas.meta.ideaTitle, { name: keywordTitle(r.seed.keyword), store });
  const description = fmt(t.ideas.meta.ideaDescription, { keyword: r.seed.keyword, store });
  const path = ideaPath(r.platform, r.seed.keyword);
  const meta = pageMetadata(lang, path, title, description);
  return {
    ...meta,
    ...(ideaIndexable(lang) ? {} : { robots: NOINDEX_FOLLOW }),
    alternates: { ...meta.alternates, languages: indexedAlternates(path, ideaIndexable) },
  };
}

/** "Market analysis" section: plain sentences built from the competitors' store data. */
function Analysis({ a, lang, keyword, storeName, date }: { a: IdeaAnalysis; lang: Locale; keyword: string; storeName: string; date: string }) {
  const t = getMessages(lang).ideas.analysis;
  const n = (x: number) => compact(lang, x);
  return (
    <section className="card mt-6 p-6" aria-labelledby="analysis">
      <h2 id="analysis" className="text-xl font-semibold tracking-tight">{fmt(t.title, { keyword, store: storeName })}</h2>
      <p className="mt-1 text-sm text-faint">{fmt(t.lead, { n: a.sample, keyword, store: storeName, date })}</p>
      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="font-semibold">{t.marketTitle}</h3>
          <p className="mt-1.5 text-sm text-secondary">
            {fmt(t.market, { n: a.sample, total: n(a.totalRatings), median: n(a.medianRatings) })}
            {a.totalInstalls ? ` ${fmt(t.installs, { installs: `${n(a.totalInstalls)}+` })}` : ''}
            {a.leader ? ` ${fmt(t.leader, { name: a.leader.name, count: n(a.leader.ratingCount), share: a.leader.share, n: a.sample })}` : ''}
          </p>
        </div>
        <div>
          <h3 className="font-semibold">{t.compTitle}</h3>
          <p className="mt-1.5 text-sm text-secondary">
            {t[a.concentration]} {fmt(t.top3, { share: a.top3Share })}
          </p>
        </div>
        <div>
          <h3 className="font-semibold">{t.ageTitle}</h3>
          <p className="mt-1.5 text-sm text-secondary">
            {a.medianLaunchYear && a.oldestYear ? `${fmt(t.age, { year: a.medianLaunchYear, oldest: a.oldestYear })} ` : ''}
            {a.newEntrants > 0 ? fmt(t.newcomers, { n: a.newEntrants, total: a.sample }) : t.newcomersNone}{' '}
            {fmt(t.upkeep, { fresh: a.recentlyUpdated, stale: a.stale, total: a.sample })}
          </p>
        </div>
        <div>
          <h3 className="font-semibold">{t.qualityTitle}</h3>
          <p className="mt-1.5 text-sm text-secondary">{a.rated === 0 ? t.qualityNone : a.below45 === 0 ? fmt(t.qualityAllHigh, { rated: a.rated }) : fmt(t.quality, { below: a.below45, rated: a.rated })}</p>
        </div>
      </div>
      {a.nameWords.length > 0 && (
        <div className="mt-6">
          <h3 className="font-semibold">{t.wordsTitle}</h3>
          <p className="mt-1.5 text-sm text-secondary">{fmt(t.wordsLead, { keyword })}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {a.nameWords.map((w) => (
              <li key={w} lang="en" className="rounded-md border border-border bg-surface-2 px-2 py-0.5 text-sm">
                {w}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-6">
        <h3 className="font-semibold">{t.tipsTitle}</h3>
        <ul className="mt-2 space-y-2 text-sm text-secondary">
          {a.tips.map((tip) => (
            <li key={tip} className="flex gap-2">
              <IconCheck className="mt-0.5 shrink-0 text-accent-text" />
              {t.tips[tip]}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function IdeaDetail({ lang, params }: { lang: Locale; params: IdeaParams }) {
  const r = resolve(params);
  if (!r) notFound();
  const { platform, seed } = r;
  const { idea, other, related } = await load(platform, seed.keyword, seed.category);
  const m = getMessages(lang);
  const t = m.ideas.detail;
  const storeName = m.common.stores[platform];
  const category = m.common.ideaCategories[seed.category] ?? seed.category;
  const pitch = m.ideas.pitches[seed.keyword] ?? seed.pitch;
  const name = keywordTitle(seed.keyword);
  const path = ideaPath(platform, seed.keyword);
  const label = idea ? ideaLabel(idea.score) : null;
  const parts = idea ? scoreParts(idea.metrics) : [];
  // Ages are measured from the check date, so the cached text stays consistent with the data.
  const pages = idea ? await appsWithPage(platform, idea.top_apps.map((a) => a.id)) : new Set<string>();
  const openIn = fmt(m.rising.detail.openIn, { store: storeName });
  const analysis = idea && idea.top_apps.length > 0 ? analyzeIdea(idea.top_apps, seed.keyword, new Date(`${idea.checked_on}T00:00:00Z`)) : null;
  const article = idea && {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: fmt(t.ldHeadline, { name }),
    description: pitch,
    inLanguage: HTML_LANG[lang],
    dateModified: idea.checked_on,
    url: `${siteUrl()}${lp(lang, path)}`,
    about: { '@type': 'Thing', name: fmt(t.ldAbout, { keyword: seed.keyword, store: storeName }) },
  };

  return (
    <>
      <SiteHeader active="ideas" lang={lang} />
      <main id="main" tabIndex={-1} className="page">
        <Breadcrumbs
          items={[
            { name: m.common.nav.ideas, href: lp(lang, '/ideas') },
            { name: category, href: lp(lang, IDEAS_HREF[platform]) },
            { name, href: lp(lang, path) },
          ]}
          label={m.common.breadcrumb}
        />

        <header className="mt-5 flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm text-faint">
              {category} · {storeName} · {t.country}
            </p>
            <h1 className="mt-1 page-title">{fmt(t.heading, { name })}</h1>
            <p className="lead mt-3">{pitch}</p>
            <Link
              href={`${lp(lang, '/keyword-rank-checker')}?${new URLSearchParams({ keyword: seed.keyword, country: 'us' }).toString()}`}
              className="btn-primary mt-5 min-h-11 px-5"
            >
              {fmt(t.checkKeyword, { keyword: seed.keyword })}
            </Link>
            {other && (
              <Link href={lp(lang, ideaPath(other.platform, seed.keyword))} className="mt-3 flex w-fit items-center gap-2 text-sm text-accent-text hover:underline">
                {fmt(t.sameIdea, { store: m.common.stores[other.platform] })}: <span className="font-semibold tabular-nums">{other.score}/100</span> →
              </Link>
            )}
          </div>
          {idea && label && (
            <div className="card flex items-center gap-4 p-5">
              <div>
                <p className="text-xs text-faint">{t.score}</p>
                <p className="mt-1 text-4xl font-semibold tabular-nums">
                  {idea.score}
                  <span className="text-base font-normal text-faint">/100</span>
                </p>
              </div>
              <span className={`text-sm font-semibold ${TONE[label.tone]}`}>{m.common.ideaLabels[label.tone]}</span>
            </div>
          )}
        </header>

        {!idea ? (
          <div className="card mt-8 p-12 text-center text-muted">{t.pending}</div>
        ) : (
          <>
            <section className="mt-8 grid gap-4 md:grid-cols-[1fr_1fr]" aria-label={t.breakdownLabel}>
              <div className="card p-5">
                <h2 className="font-semibold">{t.why}</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {localizeReasons(idea.metrics.reasons, m).map((x) => (
                    <li key={x.text} className="flex gap-2 text-secondary">
                      {x.negative ? <IconAlert className="mt-0.5 shrink-0 text-[#fbbf24]" /> : <IconCheck className="mt-0.5 shrink-0 text-up" />}
                      {x.text}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card p-5">
                <h2 className="font-semibold">{t.breakdown}</h2>
                <dl className="mt-3 space-y-3">
                  {parts.map((p) => (
                    <div key={p.key} className="grid grid-cols-[1fr_auto] gap-x-3 text-sm">
                      <dt className="text-secondary">{m.common.scoreParts[p.key] ?? p.label}</dt>
                      <dd className="tabular-nums text-muted">
                        {p.value} / {p.max}
                      </dd>
                      <dd className="col-span-2 mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${(p.value / p.max) * 100}%` }} />
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-xs text-faint">
                  {fmt(t.basedOn, { n: idea.metrics.sample, keyword: seed.keyword, date: localDate(lang, idea.checked_on) })}{' '}
                  <Link href={lp(lang, '/ideas#method')} className="underline">
                    {t.howItWorks}
                  </Link>
                </p>
              </div>
            </section>

            <section className="card mt-6 overflow-hidden" aria-labelledby="competitors">
              <h2 id="competitors" className="border-b border-border px-5 py-3 font-semibold">
                {fmt(t.competitors, { n: idea.top_apps.length, keyword: seed.keyword })}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm whitespace-nowrap">
                  <thead className="text-left text-xs text-muted">
                    <tr>
                      <th className="py-2.5 pr-1 pl-4 font-medium sm:px-5">#</th>
                      <th className="px-2 py-2.5 font-medium">{t.colApp}</th>
                      <th className="hidden px-2 py-2.5 text-right font-medium sm:table-cell">{t.colRating}</th>
                      <th className="hidden px-2 py-2.5 text-right font-medium sm:table-cell">{t.colRatings}</th>
                      {platform === 'android' && <th className="hidden px-2 py-2.5 text-right font-medium sm:table-cell">{t.colInstalls}</th>}
                      <th className="hidden px-2 py-2.5 text-right font-medium sm:table-cell">{t.colLaunched}</th>
                      <th className="hidden px-5 py-2.5 text-right font-medium sm:table-cell">{t.colUpdated}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {idea.top_apps.map((a, i) => (
                      <tr key={a.id} className="border-t border-border">
                        <td className="py-2.5 pr-1 pl-4 text-muted tabular-nums sm:px-5">{i + 1}</td>
                        <td className="max-w-[17rem] py-2.5 pr-4 pl-2 sm:max-w-[16rem] sm:pr-2">
                          <div className="flex items-center gap-3">
                            <AppIcon src={a.icon} name={a.name} size={32} />
                            <div className="min-w-0">
                              {pages.has(a.id) ? (
                                <span className="flex items-center gap-1">
                                  <Link href={lp(lang, risingAppPath(platform, a.id))} prefetch={false} className="truncate font-medium hover:text-accent-text">
                                    {a.name}
                                  </Link>
                                  <a href={storeUrl(platform, a.id, 'us')} target="_blank" rel="noreferrer" className="shrink-0 rounded p-1 text-faint hover:text-text" aria-label={`${openIn}: ${a.name}`} title={openIn}>
                                    <IconExternal aria-hidden="true" />
                                  </a>
                                </span>
                              ) : (
                                <a href={storeUrl(platform, a.id, 'us')} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-medium hover:text-accent-text">
                                  <span className="truncate">{a.name}</span> <IconExternal className="shrink-0" />
                                </a>
                              )}
                              <p className="truncate text-xs text-faint">{a.developer}</p>
                              <p className="text-xs text-muted tabular-nums sm:hidden">
                                {a.rating && a.ratingCount > 0 ? `${a.rating.toFixed(1)}★ · ` : ''}
                                {compact(lang, a.ratingCount)} {t.colRatings.toLocaleLowerCase(INTL_LOCALE[lang])}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="hidden px-2 py-2.5 text-right tabular-nums sm:table-cell">{a.rating && a.ratingCount > 0 ? `${a.rating.toFixed(1)}★` : '—'}</td>
                        <td className="hidden px-2 py-2.5 text-right text-muted tabular-nums sm:table-cell">{compact(lang, a.ratingCount)}</td>
                        {platform === 'android' && (
                          <td className="hidden px-2 py-2.5 text-right text-muted tabular-nums sm:table-cell">{a.installs ? `${compact(lang, a.installs)}+` : '—'}</td>
                        )}
                        <td className="hidden px-2 py-2.5 text-right text-muted sm:table-cell">{monthYear(lang, a.released)}</td>
                        <td className="hidden px-5 py-2.5 text-right text-muted sm:table-cell">{monthYear(lang, a.updated)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            {analysis && <Analysis a={analysis} lang={lang} keyword={seed.keyword} storeName={storeName} date={localDate(lang, idea.checked_on)} />}
          </>
        )}

        <div className="card mt-6 flex flex-col gap-4 border-accent/40 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium">{fmt(t.buildingTitle, { keyword: seed.keyword })}</p>
            <p className="mt-1 text-sm text-secondary">{fmt(t.buildingBody, { keyword: seed.keyword })}</p>
          </div>
          <Link href="/login" className="btn-primary shrink-0">
            {t.cta}
          </Link>
        </div>

        {related.length > 0 && (
          <section className="mt-10" aria-labelledby="related">
            <h2 id="related" className="text-lg font-semibold">
              {fmt(t.related, { category: category.toLocaleLowerCase(INTL_LOCALE[lang]) })}
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((x) => (
                <li key={x.keyword}>
                  <Link href={lp(lang, ideaPath(platform, x.keyword))} className="lift card flex h-full items-center gap-4 p-4 hover:border-border-strong">
                    <span className="text-xl font-semibold tabular-nums">{x.score}</span>
                    <span className="min-w-0">
                      <span className="block font-medium">{keywordTitle(x.keyword)}</span>
                      <span className="line-clamp-1 text-sm text-muted">{m.ideas.pitches[x.keyword] ?? x.pitch}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {article && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />}
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
