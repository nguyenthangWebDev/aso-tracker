// Pure helpers that turn rank_summary rows into dashboard numbers.

export interface RankPoint {
  latest_rank: number | null;
  prev_rank: number | null;
  prev_on: string | null;
}

export interface RankStats {
  ranked: number;
  avgRank: number | null;
  top10: number;
  up: number;
  down: number;
}

export function rankStats(rows: readonly RankPoint[]): RankStats {
  let sum = 0;
  let ranked = 0;
  let top10 = 0;
  let up = 0;
  let down = 0;
  for (const r of rows) {
    if (r.latest_rank !== null) {
      ranked++;
      sum += r.latest_rank;
      if (r.latest_rank <= 10) top10++;
    }
    if (!r.prev_on) continue;
    const prev = r.prev_rank;
    const cur = r.latest_rank;
    if (prev === null && cur !== null) up++;
    else if (prev !== null && cur === null) down++;
    else if (prev !== null && cur !== null && prev !== cur) {
      if (cur < prev) up++;
      else down++;
    }
  }
  return { ranked, avgRank: ranked ? Math.round((sum / ranked) * 10) / 10 : null, top10, up, down };
}

/** Signed change (positive = better). Unranked counts as `outside` (e.g. 201). */
export function rankChange(prev: number | null, cur: number | null, outside: number): number {
  return (prev ?? outside) - (cur ?? outside);
}

/**
 * Ordered daily series for a sparkline: one value (rank or null) per day,
 * starting at the first day that was checked (so a new keyword's short history
 * spans the whole sparkline instead of sitting in one corner).
 */
export function dailySeries(points: ReadonlyArray<{ rank: number | null; checked_on: string }>, days: readonly string[]) {
  const byDay = new Map(points.map((p) => [p.checked_on, p.rank]));
  const first = days.findIndex((d) => byDay.has(d));
  if (first < 0) return [];
  return days.slice(first).map((d) => (byDay.has(d) ? byDay.get(d)! : null));
}
