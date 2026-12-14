'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { storeUrl } from '@aso/shared';
import { INTL_LOCALE, fmt, localDate, type Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages';
import {
  RANK_CHECK_LIMIT,
  parseRankCheckSearch,
  rankCheckSearchUrl,
  rankOf,
  validateRankCheck,
  type RankCheckError,
  type RankCheckResult,
} from '@/lib/rank-check';
import { AppIcon } from './app-icon';
import { IconPlus, IconSearch, IconSpinner } from './icons';

type T = Messages['tools']['rankChecker'];
const FIRST_ROWS = 25;

export function RankChecker({
  lang,
  t,
  countries,
  signup,
}: {
  lang: Locale;
  t: T;
  countries: Array<{ code: string; name: string }>;
  signup: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<RankCheckError | null>(null);
  const [result, setResult] = useState<RankCheckResult | null>(null);
  const [showAll, setShowAll] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const nf = new Intl.NumberFormat(INTL_LOCALE[lang]);

  // Prefill from ?keyword=&country=&app= (shareable links); the page itself stays static.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const f = form.current;
    if (!f) return;
    for (const name of ['keyword', 'country', 'app']) {
      const v = q.get(name);
      const el = f.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;
      if (v && el && v.length <= 500) el.value = name === 'country' ? v.toLowerCase() : v;
    }
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    const app = String(data.get('app') ?? '').trim();
    const v = validateRankCheck({ keyword: data.get('keyword'), country: data.get('country'), app });
    if (!v.ok) {
      setError(v.error);
      return;
    }
    const { term, country, appId } = v.input;
    setBusy(true);
    setError(null);
    try {
      // Straight from the visitor's browser to Apple (CORS allowed): no server in between.
      const res = await fetch(rankCheckSearchUrl(term, country), { signal: AbortSignal.timeout(15_000) });
      if (!res.ok) {
        setError(res.status === 429 || res.status === 403 ? 'rate_limited' : 'store');
        return;
      }
      const items = parseRankCheckSearch(JSON.parse(await res.text()));
      setResult({ term, country, checkedAt: new Date().toISOString(), items, app: appId ? { id: appId, rank: rankOf(items, appId) } : null });
      setShowAll((appId ? (rankOf(items, appId) ?? 0) : 0) > FIRST_ROWS);
      const q = new URLSearchParams({ keyword: term, country });
      if (app) q.set('app', app);
      window.history.replaceState(null, '', `${window.location.pathname}?${q.toString()}`);
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch (err) {
      setError(err instanceof SyntaxError || (err instanceof Error && err.message.startsWith('iTunes')) ? 'store' : 'network');
    } finally {
      setBusy(false);
    }
  }

  const countryName = (code: string) => countries.find((c) => c.code === code)?.name ?? code.toUpperCase();
  const rows = result ? (showAll ? result.items : result.items.slice(0, FIRST_ROWS)) : [];
  const vars: Record<string, string | number> = result ? { term: result.term, country: countryName(result.country), limit: RANK_CHECK_LIMIT } : {};

  return (
    <div>
      <form ref={form} onSubmit={onSubmit} className="card grid gap-4 p-5 sm:p-6 md:grid-cols-[1fr_200px]">
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">{t.form.keyword}</span>
          <input name="keyword" required maxLength={100} placeholder={t.form.keywordPlaceholder} className="input" autoComplete="off" />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">{t.form.country}</span>
          <select name="country" defaultValue="us" className="input">
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm md:col-span-2">
          <span className="font-medium">{t.form.app}</span>
          <input name="app" maxLength={500} placeholder={t.form.appPlaceholder} className="input" autoComplete="off" inputMode="url" aria-describedby="app-hint" />
          <span id="app-hint" className="text-xs text-faint">
            {t.form.appHint}
          </span>
        </label>
        <div className="md:col-span-2">
          <button type="submit" className="btn-primary w-full px-6 py-2.5" disabled={busy}>
            {busy ? <IconSpinner className="animate-spin" /> : <IconSearch />}
            {busy ? t.form.checking : t.form.submit}
          </button>
        </div>
        <p role="alert" className="text-sm text-down md:col-span-2 empty:hidden">
          {error ? t.errors[error] : ''}
        </p>
      </form>

      {result && (
        <div ref={resultRef} tabIndex={-1} className="mt-8 outline-none" aria-live="polite">
          {result.app && (
            <p className={`mb-4 rounded-lg border px-4 py-3 text-base font-medium ${result.app.rank ? 'border-primary/40 bg-primary/10' : 'border-border bg-surface'}`}>
              {result.app.rank ? fmt(t.result.ranked, { ...vars, rank: result.app.rank }) : fmt(t.result.notRanked, vars)}
            </p>
          )}
          <h2 className="text-lg font-semibold">{fmt(t.result.title, vars)}</h2>
          <p className="mt-1 text-xs text-faint">{fmt(t.result.checked, { date: localDate(lang, result.checkedAt.slice(0, 10), 'long') })}</p>
          {result.items.length === 0 ? (
            <p className="mt-4 text-muted">{t.result.empty}</p>
          ) : (
            <div className="card mt-4 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-surface-2 text-left text-xs text-muted">
                  <tr>
                    <th scope="col" className="w-14 px-3 py-2.5 text-center font-medium">{t.result.rank}</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">{t.result.app}</th>
                    <th scope="col" className="hidden px-3 py-2.5 text-right font-medium sm:table-cell">{t.result.rating}</th>
                    <th scope="col" className="w-24 px-3 py-2.5"><span className="sr-only">{t.result.track}</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((it, i) => {
                    const mine = result.app?.id === it.id;
                    return (
                      <tr key={it.id} className={`border-t border-border ${mine ? 'bg-primary/10' : ''}`}>
                        <td className="px-3 py-2.5 text-center font-semibold tabular-nums">{i + 1}</td>
                        <td className="px-3 py-2.5">
                          <div className="flex min-w-0 items-center gap-3">
                            <AppIcon src={it.icon} name={it.name} size={36} />
                            <div className="min-w-0">
                              <a
                                href={storeUrl('ios', it.id, result.country)}
                                target="_blank"
                                rel="noopener noreferrer nofollow"
                                className="block truncate font-medium hover:text-accent-text"
                              >
                                {it.name}
                              </a>
                              <p className="truncate text-xs text-muted">
                                {mine && <span className="mr-1.5 rounded bg-primary px-1.5 py-0.5 text-[11px] font-medium text-white">{t.result.yours}</span>}
                                {it.developer}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="hidden px-3 py-2.5 text-right text-xs whitespace-nowrap text-muted tabular-nums sm:table-cell">
                          {it.rating !== null && it.ratings ? (
                            <>
                              <span className="text-text">{it.rating.toFixed(1)}★</span>
                              <br />
                              {fmt(t.result.ratings, { n: nf.format(it.ratings) })}
                            </>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <Link
                            href={`/dashboard?add=${encodeURIComponent(storeUrl('ios', it.id, result.country))}`}
                            rel="nofollow"
                            prefetch={false}
                            className="btn-ghost min-h-9 px-2.5 py-1.5 text-xs"
                            aria-label={fmt(t.result.trackLabel, { name: it.name })}
                          >
                            <IconPlus />
                            {t.result.track}
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!showAll && result.items.length > FIRST_ROWS && (
                <button type="button" onClick={() => setShowAll(true)} className="w-full border-t border-border py-3 text-sm text-accent-text hover:bg-surface-2">
                  {fmt(t.result.showAll, { n: result.items.length })}
                </button>
              )}
            </div>
          )}

          <aside className="card mt-8 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">{t.cta.title}</h2>
              <p className="mt-1 text-sm text-muted">{t.cta.text}</p>
            </div>
            <Link href={signup} className="btn-primary shrink-0 px-5 py-2.5">
              {t.cta.button}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
