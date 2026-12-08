'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ConfirmButton } from './forms';
import { Delta, IconSearch } from './icons';
import { Sparkline } from './sparkline';
import { fmt, localDate, type Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages';

/** Strings for the table (plain data — passed from the server page). `outOfTop` already has top N filled in. */
export type KeywordTableText = Messages['app']['keywordTable'];

export interface KeywordRowData {
  id: string;
  term: string;
  country: string;
  flag: string;
  rank: number | null;
  /** null when there is no previous check to compare with */
  change: number | null;
  /** 'new' = entered the results, 'out' = dropped out, 'num' = moved within */
  changeKind: 'num' | 'new' | 'out' | null;
  status: 'ranked' | 'unranked' | 'pending';
  checkedOn: string | null;
  spark: Array<number | null>;
  competitors: Array<{ rank: number | null; status: 'ranked' | 'unranked' | 'pending' }>;
}

type SortKey = 'rank' | 'change' | 'term';

export function KeywordTable({
  appId,
  rows,
  competitorNames,
  topN,
  selectedId,
  range,
  removeAction,
  locale,
  text: t,
}: {
  appId: string;
  rows: KeywordRowData[];
  competitorNames: string[];
  topN: number;
  selectedId: string | null;
  range: number;
  removeAction: (formData: FormData) => Promise<void>;
  locale: Locale;
  text: KeywordTableText;
}) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<SortKey>('rank');
  const multiCountry = new Set(rows.map((r) => r.country)).size > 1;

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = needle ? rows.filter((r) => r.term.includes(needle) || r.country === needle) : rows;
    const rankKey = (r: KeywordRowData) => (r.status === 'ranked' ? r.rank! : r.status === 'unranked' ? 100_000 : 200_000);
    return [...filtered].sort((a, b) => {
      if (sort === 'term') return a.term.localeCompare(b.term);
      if (sort === 'change') return Math.abs(b.change ?? 0) - Math.abs(a.change ?? 0) || rankKey(a) - rankKey(b);
      return rankKey(a) - rankKey(b) || a.term.localeCompare(b.term);
    });
  }, [rows, q, sort]);

  const rankText = (rank: number | null, status: KeywordRowData['status']) =>
    status === 'pending' ? t.pending : status === 'unranked' ? `>${topN}` : `#${rank}`;

  return (
    <section className="card overflow-hidden" aria-labelledby="kw-heading">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-3">
        <h2 id="kw-heading" className="mr-auto font-semibold">
          {t.heading} <span className="font-normal text-muted">({rows.length})</span>
        </h2>
        <label className="relative">
          <span className="sr-only">{t.filterLabel}</span>
          <IconSearch className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-faint" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.filterPlaceholder}
            className="input w-40 py-1.5 pl-8 sm:w-48"
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-muted">
          {t.sort}
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="input w-auto py-1.5">
            <option value="rank">{t.sortRank}</option>
            <option value="change">{t.sortChange}</option>
            <option value="term">{t.sortTerm}</option>
          </select>
        </label>
      </div>

      {rows.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-muted">{t.empty}</p>
      ) : shown.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted">{fmt(t.noMatch, { q })}</p>
      ) : (
        <div className="relative max-h-[75vh] overflow-auto">
          <table className="w-full text-sm whitespace-nowrap">
            <thead className="sticky top-0 z-20 bg-surface text-left text-xs text-muted shadow-[0_1px_0_var(--color-border)]">
              <tr>
                <th className="sticky left-0 z-30 bg-surface px-3 py-2.5 font-medium sm:px-5">{t.colKeyword}</th>
                <th className="px-2 py-2.5 text-right font-medium">{t.colRank}</th>
                <th className="px-2 py-2.5 text-right font-medium">{t.colChange}</th>
                <th className="hidden px-3 py-2.5 font-medium sm:table-cell">{t.colLast14}</th>
                {competitorNames.map((n) => (
                  <th key={n} className="hidden max-w-32 truncate px-2 py-2.5 text-right font-medium md:table-cell" title={n}>
                    {n}
                  </th>
                ))}
                <th className="w-10 px-2 py-2.5">
                  <span className="sr-only">{t.colActions}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => {
                const isSelected = r.id === selectedId;
                return (
                  <tr
                    key={r.id}
                    className={`border-t border-border ${isSelected ? 'bg-primary/10' : 'hover:bg-surface-2/40'}`}
                    aria-current={isSelected ? 'true' : undefined}
                  >
                    <td className={`sticky left-0 z-10 min-w-[7.5rem] px-3 py-2 whitespace-normal sm:px-5 sm:whitespace-nowrap ${isSelected ? 'bg-[#17233d]' : 'bg-surface'}`}>
                      <Link href={`/apps/${appId}?k=${r.id}&r=${range}#chart`} scroll={false} className="font-medium hover:text-accent-text">
                        {r.term}
                      </Link>
                      <span className="ml-2 text-xs text-faint">
                        {multiCountry ? `${r.flag} ` : ''}
                        {r.country.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-1.5 py-2 text-right sm:px-2">
                      <span
                        className={
                          r.status === 'ranked'
                            ? `font-semibold tabular-nums ${r.rank! <= 10 ? 'text-up' : ''}`
                            : 'text-xs text-faint'
                        }
                        title={r.checkedOn ? fmt(t.checked, { date: localDate(locale, r.checkedOn) }) : t.updatesDaily}
                      >
                        {rankText(r.rank, r.status)}
                      </span>
                    </td>
                    <td className="px-1.5 py-2 text-right sm:px-2">
                      {r.changeKind === 'out' ? (
                        <span className="rounded bg-down/15 px-1.5 py-0.5 text-[11px] font-semibold text-down">
                          {t.out}<span className="hidden sm:inline">{t.outOfTop}</span>
                        </span>
                      ) : r.changeKind === 'new' ? (
                        <span className="rounded bg-up/15 px-1.5 py-0.5 text-[11px] font-semibold text-up">{t.new}</span>
                      ) : r.change === null || r.change === 0 ? (
                        <span className="text-faint">–</span>
                      ) : (
                        <Delta up={r.change > 0} by={Math.abs(r.change)} />
                      )}
                    </td>
                    <td className="hidden px-3 py-2 sm:table-cell">
                      <Sparkline values={r.spark} />
                      <span className="sr-only">
                        {fmt(t.rankedDays, { k: r.spark.filter((v) => v !== null).length, n: r.spark.length })}
                      </span>
                    </td>
                    {r.competitors.map((c, i) => (
                      <td key={i} className="hidden px-2 py-2 text-right text-muted tabular-nums md:table-cell">
                        {c.status === 'ranked' ? `#${c.rank}` : <span className="text-xs text-faint">{rankText(null, c.status)}</span>}
                      </td>
                    ))}
                    <td className="px-1 py-2 text-right sm:px-2">
                      <form action={removeAction}>
                        <input type="hidden" name="appId" value={appId} />
                        <input type="hidden" name="keywordId" value={r.id} />
                        <ConfirmButton icon label={fmt(t.stopTracking, { term: r.term })} confirmText={fmt(t.stopTrackingConfirm, { term: r.term })} />
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
