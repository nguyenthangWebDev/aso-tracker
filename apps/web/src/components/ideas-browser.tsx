'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { IDEA_CATEGORIES, ideaLabel, ideaPath, keywordTitle, type PlatformValue } from '@aso/shared';
import { fmt, lp, type Locale } from '@/i18n/config';
import { AppIcon } from './app-icon';

/** A card already localized on the server (plain strings only). */
export interface BrowserIdea {
  id: string;
  keyword: string;
  /** English category (filter key). */
  category: string;
  pitch: string;
  score: number;
  parts: Array<{ key: string; value: number; max: number }>;
  competitors: number;
  icons: Array<{ id: string; name: string; icon: string | null }>;
}

export interface IdeasBrowserStrings {
  categoryLabel: string;
  all: string;
  listLabel: string;
  empty: string;
  scoreAria: string;
  competitors: string;
  seeAnalysis: string;
  seeAnalysisSr: string;
  showAll: string;
  /** English category → display name. */
  categories: Record<string, string>;
  /** Tone → label (Hot / Promising / …). */
  labels: Record<'hot' | 'good' | 'fair' | 'hard', string>;
  /** Score part key → name (Demand, Newcomers…). */
  parts: Record<string, string>;
}

const TONE: Record<ReturnType<typeof ideaLabel>['tone'], { ring: string; badge: string }> = {
  hot: { ring: '#22c55e', badge: 'bg-up/15 text-up' },
  good: { ring: '#60a5fa', badge: 'bg-primary/20 text-accent-text' },
  fair: { ring: '#f59e0b', badge: 'bg-[#f59e0b]/15 text-[#fbbf24]' },
  hard: { ring: '#64748b', badge: 'bg-surface-2 text-muted' },
};

const PAGE = 12;

function ScoreRing({ score, color, label }: { score: number; color: string; label: string }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-14 w-14 shrink-0" role="img" aria-label={label}>
      <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90" aria-hidden="true">
        <circle cx="28" cy="28" r={r} fill="none" stroke="#1e293b" strokeWidth="5" />
        <circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${(score / 100) * c} ${c}`} />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-sm font-semibold tabular-nums">{score}</span>
        <span className="mt-0.5 text-[9px] text-faint">/100</span>
      </span>
    </div>
  );
}

/** Category filter + "show all" run in the browser so the page itself can be cached. */
export function IdeasBrowser({ ideas, platform, lang, t }: { ideas: BrowserIdea[]; platform: PlatformValue; lang: Locale; t: IdeasBrowserStrings }) {
  const [cat, setCat] = useState<string>('all');
  const [showAll, setShowAll] = useState(false);
  const filtered = useMemo(() => (cat === 'all' ? ideas : ideas.filter((i) => i.category === cat)), [ideas, cat]);
  const shown = showAll ? filtered : filtered.slice(0, PAGE);

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="no-scrollbar -mx-4 overflow-x-auto px-4 pt-6 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:overflow-visible md:px-0" role="group" aria-label={t.categoryLabel}>
          <ul className="flex gap-2 md:flex-wrap">
            {['all', ...IDEA_CATEGORIES].map((c) => (
              <li key={c}>
                <button
                  type="button"
                  onClick={() => {
                    setCat(c);
                    setShowAll(false);
                  }}
                  aria-pressed={c === cat}
                  className={`block rounded-full border px-3 py-1 text-sm whitespace-nowrap ${
                    c === cat ? 'border-accent bg-accent/15 text-text' : 'border-border text-muted hover:border-faint hover:text-text'
                  }`}
                >
                  {c === 'all' ? t.all : (t.categories[c] ?? c)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-label={t.listLabel} aria-live="polite">
        {shown.length === 0 ? (
          <div className="card p-12 text-center text-muted">{t.empty}</div>
        ) : (
          <ol className="grid gap-4 md:grid-cols-2">
            {shown.map((idea, i) => {
              const label = ideaLabel(idea.score);
              const tone = TONE[label.tone];
              const href = lp(lang, ideaPath(platform, idea.keyword));
              return (
                <li key={idea.id} className="lift flex flex-col rounded-2xl border border-border bg-surface p-5 hover:border-border-strong">
                  <div className="flex items-start gap-4">
                    <ScoreRing score={idea.score} color={tone.ring} label={fmt(t.scoreAria, { score: idea.score })} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-faint">#{i + 1}</span>
                        <h2 className="text-lg font-semibold">
                          <Link href={href} className="hover:text-accent-text">
                            {keywordTitle(idea.keyword)}
                          </Link>
                        </h2>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone.badge}`}>{t.labels[label.tone]}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-faint">{t.categories[idea.category] ?? idea.category}</p>
                      <p className="mt-2 text-sm text-secondary">{idea.pitch}</p>
                    </div>
                  </div>

                  <dl className="mt-4 mb-4 grid grid-cols-2 gap-x-5 gap-y-2.5 text-xs">
                    {idea.parts.map((p) => (
                      <div key={p.key}>
                        <div className="flex justify-between gap-2">
                          <dt className="truncate text-muted">{t.parts[p.key] ?? p.key}</dt>
                          <dd className="tabular-nums text-secondary">
                            {p.value}/{p.max}
                          </dd>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-surface-2" aria-hidden="true">
                          <div className="h-1.5 rounded-full" style={{ width: `${Math.round((p.value / p.max) * 100)}%`, background: tone.ring }} />
                        </div>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border pt-3">
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <span className="flex -space-x-2" aria-hidden="true">
                        {idea.icons.map((a) => (
                          <span key={a.id} className="rounded-[22%] ring-2 ring-surface">
                            <AppIcon src={a.icon} name={a.name} size={22} />
                          </span>
                        ))}
                      </span>
                      {fmt(t.competitors, { n: idea.competitors })}
                    </div>
                    <Link href={href} className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-accent-text hover:underline">
                      {t.seeAnalysis}<span className="sr-only">{fmt(t.seeAnalysisSr, { keyword: idea.keyword })}</span> →
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        {!showAll && filtered.length > shown.length && (
          <div className="mt-6 text-center">
            <button type="button" onClick={() => setShowAll(true)} className="btn-ghost">
              {fmt(t.showAll, { n: filtered.length })}
            </button>
          </div>
        )}
      </section>
    </>
  );
}
