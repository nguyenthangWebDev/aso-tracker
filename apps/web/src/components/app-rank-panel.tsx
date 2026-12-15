'use client';

import { useEffect, useState } from 'react';
import { fmt, type Locale } from '@/i18n/config';
import { RankChart, type ChartPoint, type ChartSeries, type RankChartText } from './rank-chart';
import { SERIES_COLORS } from '@/lib/format';

type Chart = 'free' | 'grossing';
export interface PanelNeighbour { id: string; name: string; rank: number; href: string | null }
export interface PanelRank { country: string; chart: Chart; rank: number; prev: number | null | undefined; around: PanelNeighbour[] }
export interface PanelHistory { country: string; chart: Chart; checked_on: string; rank: number }
export interface PanelText {
  title: string; history: string; country: string; free: string; grossing: string;
  was: string; isNew: string; note: string; notRanked: string; nearby: string;
}

/**
 * Country picker for an app page. The page itself stays cached (ISR); the chosen country lives in ?country=
 * and is read on the client, so shared links open on the same country.
 */
export function AppRankPanel({
  countries, ranks, history, text, chartText, appName, locale, markers,
}: {
  countries: { code: string; name: string; flag: string }[];
  ranks: PanelRank[];
  history: PanelHistory[];
  text: PanelText;
  chartText: RankChartText;
  appName: string;
  locale: Locale;
  markers: { date: string; label: string }[];
}) {
  const first = countries[0]?.code ?? '';
  const [country, setCountry] = useState(first);
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('country')?.toLowerCase();
    if (c && countries.some((x) => x.code === c)) setCountry(c);
  }, [countries]);
  const pick = (c: string) => {
    setCountry(c);
    const u = new URL(window.location.href);
    if (c === first) u.searchParams.delete('country');
    else u.searchParams.set('country', c);
    window.history.replaceState(null, '', u);
  };

  const cards = ranks.filter((r) => r.country === country);
  const rows = history.filter((r) => r.country === country);
  const series: ChartSeries[] = (['free', 'grossing'] as const)
    .filter((c) => rows.some((r) => r.chart === c))
    .map((c, i) => ({ id: c, name: text[c], color: SERIES_COLORS[i]! }));
  const data: ChartPoint[] = [...new Set(rows.map((r) => r.checked_on))].map((date) => {
    const p: ChartPoint = { date };
    for (const s of series) p[s.id] = rows.find((r) => r.checked_on === date && r.chart === s.id)?.rank ?? null;
    return p;
  });

  return (
    <section className="mt-8" aria-labelledby="ranks-h">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="ranks-h" className="text-xl font-semibold">{text.title}</h2>
        <label className="flex items-center gap-2 text-sm text-muted">
          {text.country}
          <select value={country} onChange={(e) => pick(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text">
            {countries.map((c) => (
              <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
            ))}
          </select>
        </label>
      </div>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {(['free', 'grossing'] as const).map((chart) => {
          const r = cards.find((x) => x.chart === chart);
          return (
            <li key={chart} className="card p-4">
              <p className="text-xs text-muted">{text[chart]}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{r ? `#${r.rank}` : '—'}</p>
              <p className="text-xs text-faint">
                {!r ? text.notRanked : r.prev === undefined ? '' : r.prev === null ? text.isNew : r.prev === r.rank ? '' : `${r.prev > r.rank ? '▲' : '▼'} ${Math.abs(r.prev - r.rank)} · ${fmt(text.was, { n: r.prev })}`}
              </p>
            </li>
          );
        })}
      </ul>
      {cards.some((r) => r.around.length > 1) && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold">{text.nearby}</h3>
          <div className="mt-2 grid gap-3 md:grid-cols-2">
            {cards.filter((r) => r.around.length > 1).map((r) => (
              <div key={r.chart} className="card p-4">
                <p className="mb-2 text-xs text-muted">{text[r.chart]}</p>
                <ol className="space-y-0.5 text-sm">
                  {r.around.map((a) => {
                    const me = a.rank === r.rank;
                    return (
                      <li key={a.id} className={`flex items-center gap-3 rounded-lg px-2 py-1.5 ${me ? 'bg-primary/15 font-semibold' : ''}`} aria-current={me ? 'true' : undefined}>
                        <span className="w-8 shrink-0 tabular-nums text-muted">#{a.rank}</span>
                        {a.href && !me ? <a href={a.href} className="min-w-0 flex-1 truncate text-accent-text hover:underline">{a.name}</a> : <span className="min-w-0 flex-1 truncate">{a.name}</span>}
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </div>
      )}
      {series.length > 0 && (
        <div className="card mt-4 p-4 sm:p-5">
          <h3 className="mb-3 text-sm font-semibold">{text.history}</h3>
          <RankChart series={series} data={data} notRankedLabel={appName} title={`${appName} – ${text.history}`} locale={locale} markers={markers} text={{ ...chartText, you: '', explainer: text.note }} />
        </div>
      )}
      <p className="mt-2 text-xs text-faint">{text.note}</p>
    </section>
  );
}
