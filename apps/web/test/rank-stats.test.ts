import { describe, expect, it } from 'vitest';
import { dailySeries, rankChange, rankStats } from '../src/lib/rank-stats';

describe('rankStats', () => {
  it('summarises latest vs previous ranks', () => {
    const s = rankStats([
      { latest_rank: 4, prev_rank: 6, prev_on: '2026-12-07' }, // up
      { latest_rank: 12, prev_rank: 9, prev_on: '2026-12-07' }, // down
      { latest_rank: 30, prev_rank: null, prev_on: '2026-12-07' }, // appeared → up
      { latest_rank: null, prev_rank: 50, prev_on: '2026-12-07' }, // dropped → down
      { latest_rank: 8, prev_rank: null, prev_on: null }, // first check → no change
    ]);
    expect(s).toEqual({ ranked: 4, avgRank: 13.5, top10: 2, up: 2, down: 2 });
    expect(rankStats([]).avgRank).toBeNull();
  });

  it('rankChange treats unranked as just outside the list', () => {
    expect(rankChange(10, 4, 201)).toBe(6);
    expect(rankChange(null, 150, 201)).toBe(51);
    expect(rankChange(120, null, 201)).toBe(-81);
  });

  it('dailySeries starts at the first checked day and keeps gaps', () => {
    const days = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08'];
    expect(dailySeries([{ checked_on: '2026-12-06', rank: 9 }, { checked_on: '2026-12-08', rank: 7 }], days)).toEqual([9, null, 7]);
    expect(dailySeries([], days)).toEqual([]);
  });
});
