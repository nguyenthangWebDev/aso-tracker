import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  IDEA_SEEDS,
  STORE_NAMES,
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
import { createPublicClient } from '@/lib/supabase/public';
import { siteUrl } from '@/lib/site';
import { SiteFooter } from '@/components/site-footer';

type Params = Promise<{ store: string; slug: string }>;

const fmt = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n));
const monthYear = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—';
const TONE = { hot: 'text-up', good: 'text-accent-text', fair: 'text-[#fbbf24]', hard: 'text-muted' } as const;

function resolve(p: Awaited<Params>) {
  const platform = storeFromSlug(p.store);
  const seed = IDEA_SEEDS.find((s) => ideaSlug(s.keyword) === p.slug);
  return platform && seed ? { platform, seed } : null;
}

// Cached HTML (ISR); ideas are rescored weekly. Errors throw so the cache keeps the last good page.
export const revalidate = 86400;
export function generateStaticParams() {
  return [];
}

async function load(platform: PlatformValue, keyword: string, category: string) {
  {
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
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const r = resolve(await params);
  if (!r) return { title: 'App idea' };
  const name = keywordTitle(r.seed.keyword);
  const title = `${name} app idea — demand, competitors & opportunity score (${STORE_NAMES[r.platform]})`;
  const path = ideaPath(r.platform, r.seed.keyword);
  return {
    title,
    description: `Is a ${r.seed.keyword} app worth building? Live ${STORE_NAMES[r.platform]} data on demand, the top 5 competitors, ratings and newcomers, scored 0–100 and updated weekly.`,
    alternates: { canonical: path },
    openGraph: { title, url: path },
  };
}

export default async function IdeaPage({ params }: { params: Params }) {
  const r = resolve(await params);
  if (!r) notFound();
  const { platform, seed } = r;
  const { idea, other, related } = await load(platform, seed.keyword, seed.category);
  const name = keywordTitle(seed.keyword);
  const path = ideaPath(platform, seed.keyword);
  const label = idea ? ideaLabel(idea.score) : null;
  const parts = idea ? scoreParts(idea.metrics) : [];
  const article = idea && {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${name} app idea: market analysis`,
    description: seed.pitch,
    dateModified: idea.checked_on,
    url: `${siteUrl()}${path}`,
    about: { '@type': 'Thing', name: `${seed.keyword} apps on ${STORE_NAMES[platform]}` },
  };

  return (
    <>
      <SiteHeader active="ideas" />
      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-6 py-10">
        <Breadcrumbs
          items={[
            { name: 'App ideas', href: '/ideas' },
            { name: `${seed.category}`, href: platform === 'ios' ? '/ideas' : '/ideas/google-play' },
            { name, href: path },
          ]}
        />

        <header className="mt-5 flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm text-faint">
              {seed.category} · {STORE_NAMES[platform]} · US
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{name} app</h1>
            <p className="mt-3 text-lg text-secondary">{seed.pitch}</p>
          </div>
          {idea && label && (
            <div className="card flex items-center gap-4 p-5">
              <div>
                <p className="text-xs text-faint">Opportunity score</p>
                <p className="mt-1 text-4xl font-semibold tabular-nums">
                  {idea.score}
                  <span className="text-base font-normal text-faint">/100</span>
                </p>
              </div>
              <span className={`text-sm font-semibold ${TONE[label.tone]}`}>{label.label}</span>
            </div>
          )}
        </header>

        {!idea ? (
          <div className="card mt-8 p-12 text-center text-muted">This niche is being analysed — check back after the weekly update.</div>
        ) : (
          <>
            <section className="mt-8 grid gap-4 md:grid-cols-[1fr_1fr]" aria-label="Score breakdown">
              <div className="card p-5">
                <h2 className="font-semibold">Why this score</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {idea.metrics.reasons.map((t) => {
                    const negative = /entrenched|well rated|Small niche/.test(t);
                    return (
                      <li key={t} className="flex gap-2 text-secondary">
                        {negative ? <IconAlert className="mt-0.5 shrink-0 text-[#fbbf24]" /> : <IconCheck className="mt-0.5 shrink-0 text-up" />}
                        {t}
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="card p-5">
                <h2 className="font-semibold">Score breakdown</h2>
                <dl className="mt-3 space-y-3">
                  {parts.map((p) => (
                    <div key={p.key} className="grid grid-cols-[1fr_auto] gap-x-3 text-sm">
                      <dt className="text-secondary">{p.label}</dt>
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
                  Based on the top {idea.metrics.sample} results for “{seed.keyword}”, updated {idea.checked_on}.{' '}
                  <Link href="/ideas#method" className="underline">
                    How it works
                  </Link>
                </p>
              </div>
            </section>

            <section className="card mt-6 overflow-hidden" aria-labelledby="competitors">
              <h2 id="competitors" className="border-b border-border px-5 py-3 font-semibold">
                Top {idea.top_apps.length} competitors for “{seed.keyword}”
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm whitespace-nowrap">
                  <thead className="text-left text-xs text-muted">
                    <tr>
                      <th className="px-5 py-2.5 font-medium">#</th>
                      <th className="px-2 py-2.5 font-medium">App</th>
                      <th className="px-2 py-2.5 text-right font-medium">Rating</th>
                      <th className="px-2 py-2.5 text-right font-medium">Ratings</th>
                      {platform === 'android' && <th className="hidden px-2 py-2.5 text-right font-medium sm:table-cell">Installs</th>}
                      <th className="hidden px-2 py-2.5 text-right font-medium sm:table-cell">Launched</th>
                      <th className="hidden px-5 py-2.5 text-right font-medium sm:table-cell">Last update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {idea.top_apps.map((a, i) => (
                      <tr key={a.id} className="border-t border-border">
                        <td className="px-5 py-2.5 text-muted tabular-nums">{i + 1}</td>
                        <td className="max-w-[16rem] px-2 py-2.5">
                          <div className="flex items-center gap-3">
                            <AppIcon src={a.icon} name={a.name} size={32} />
                            <div className="min-w-0">
                              <a href={storeUrl(platform, a.id, 'us')} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-medium hover:text-accent-text">
                                <span className="truncate">{a.name}</span> <IconExternal className="shrink-0" />
                              </a>
                              <p className="truncate text-xs text-faint">{a.developer}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-2.5 text-right tabular-nums">{a.rating && a.ratingCount > 0 ? `${a.rating.toFixed(1)}★` : '—'}</td>
                        <td className="px-2 py-2.5 text-right text-muted tabular-nums">{fmt(a.ratingCount)}</td>
                        {platform === 'android' && (
                          <td className="hidden px-2 py-2.5 text-right text-muted tabular-nums sm:table-cell">{a.installs ? `${fmt(a.installs)}+` : '—'}</td>
                        )}
                        <td className="hidden px-2 py-2.5 text-right text-muted sm:table-cell">{monthYear(a.released)}</td>
                        <td className="hidden px-5 py-2.5 text-right text-muted sm:table-cell">{monthYear(a.updated)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {other && (
            <Link href={ideaPath(other.platform, seed.keyword)} className="lift card flex items-center justify-between p-5 hover:border-border-strong">
              <span>
                <span className="block text-xs text-faint">Same idea on {STORE_NAMES[other.platform]}</span>
                <span className="font-medium">{name}</span>
              </span>
              <span className="text-2xl font-semibold tabular-nums">
                {other.score}
                <span className="text-sm font-normal text-faint">/100</span>
              </span>
            </Link>
          )}
          <div className="card border-accent/40 p-5">
            <p className="font-medium">Building a {seed.keyword} app?</p>
            <p className="mt-1 text-sm text-secondary">Track “{seed.keyword}” and your rivals&apos; rankings every day — free during the beta.</p>
            <Link href="/login" className="btn-primary mt-4">
              Start tracking — free
            </Link>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-10" aria-labelledby="related">
            <h2 id="related" className="text-lg font-semibold">
              More {seed.category.toLowerCase()} ideas
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((x) => (
                <li key={x.keyword}>
                  <Link href={ideaPath(platform, x.keyword)} className="lift card flex h-full items-center gap-4 p-4 hover:border-border-strong">
                    <span className="text-xl font-semibold tabular-nums">{x.score}</span>
                    <span className="min-w-0">
                      <span className="block font-medium">{keywordTitle(x.keyword)}</span>
                      <span className="line-clamp-1 text-sm text-muted">{x.pitch}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {article && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />}
      </main>
      <SiteFooter />
    </>
  );
}
