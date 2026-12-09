import { describe, expect, it } from 'vitest';
import { chartInsights } from '../src/lib/chart-insights';

const app = (id: string, developer: string | null = null) => ({ id, name: id.toUpperCase(), developer, icon: null });

describe('chartInsights', () => {
  it('handles a first-day chart without history', () => {
    const r = chartInsights([app('a', 'X'), app('b', 'X'), app('c')], null);
    expect(r.leaders).toEqual(['A', 'B', 'C']);
    expect(r.newEntries).toBeNull();
    expect(r.dropped).toBeNull();
    expect(r.climber).toBeNull();
    expect(r.topDeveloper).toEqual({ name: 'X', count: 2 });
  });

  it('counts new entries, drop-outs, biggest climber and faller', () => {
    const prev = [app('a'), app('b'), app('c'), app('d'), app('e')];
    const now = [app('d'), app('a'), app('n'), app('b'), app('c')];
    const r = chartInsights(now, prev);
    expect(r.newEntries).toBe(1);
    expect(r.dropped).toBe(1); // e
    expect(r.climber).toEqual({ name: 'D', position: 1, by: 3 });
    // B (#2→#4) and C (#3→#5) both fell 2; the higher-ranked one is reported.
    expect(r.faller).toEqual({ name: 'B', position: 4, by: 2 });
  });

  it('ignores developers with a single app', () => {
    expect(chartInsights([app('a', 'X'), app('b', 'Y')], null).topDeveloper).toBeNull();
  });
});
