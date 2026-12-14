import { describe, expect, it } from 'vitest';
import { analyzeIdea, sharedNameWords } from '../src/idea-analysis';

const now = new Date('2026-12-14T00:00:00Z');
const app = (name: string, ratingCount: number, rating: number | null, released: string | null, updated: string | null, installs?: number) => ({
  id: name,
  name,
  developer: null,
  icon: null,
  rating,
  ratingCount,
  released,
  updated,
  installs,
});

describe('sharedNameWords', () => {
  it('keeps words used by 2+ names, minus the keyword and stopwords', () => {
    const names = ['Habit Tracker - Daily Planner', 'HabitNow Daily Routine Planner', 'Loop Habit Tracker', 'Streaks: Routine App'];
    expect(sharedNameWords(names, 'habit tracker')).toEqual(['daily', 'planner', 'routine']);
    expect(sharedNameWords(['AI Headshots Generator', 'Pro Headshots: AI Generator'], 'ai headshot')).toEqual(['generator']);
  });
});

describe('analyzeIdea', () => {
  it('detects a dominated, ageing market with weak ratings', () => {
    const a = analyzeIdea(
      [
        app('Big One', 90_000, 4.2, '2014-01-01', '2024-06-01', 5_000_000),
        app('Two Timer', 5_000, 4.4, '2016-05-01', '2025-01-01', 500_000),
        app('Three Timer', 3_000, 4.8, '2020-01-01', '2026-11-20'),
        app('Four', 2_000, 4.7, '2018-01-01', '2026-10-01'),
      ],
      'timer',
      now,
    );
    expect(a.leader).toEqual({ name: 'Big One', ratingCount: 90_000, share: 90 });
    expect(a.concentration).toBe('dominated');
    expect(a.top3Share).toBe(98);
    expect(a.below45).toBe(2);
    expect(a.oldestYear).toBe(2014);
    expect(a.medianLaunchYear).toBe(2017);
    expect(a.stale).toBe(2);
    expect(a.recentlyUpdated).toBe(2);
    expect(a.newEntrants).toBe(0);
    expect(a.totalInstalls).toBe(5_500_000);
    expect(a.tips).toEqual(['longTail', 'quality', 'neglect']);
  });

  it('flags small demand and newcomers in a spread-out niche', () => {
    const a = analyzeIdea(
      [
        app('Plant Care Pro', 300, 4.8, '2026-01-01', '2026-12-01'),
        app('Plant Buddy', 250, 4.9, '2025-12-01', '2026-11-01'),
        app('Green Plant Care', 280, 4.7, '2022-01-01', '2026-12-01'),
        app('Leafy', 260, 4.8, '2021-01-01', '2026-09-30'),
      ],
      'plant care',
      now,
    );
    expect(a.concentration).toBe('moderate');
    expect(a.leader?.share).toBe(28);
    expect(a.tips).toEqual(['smallDemand', 'newcomers', 'differentiate']);
    expect(a.totalInstalls).toBeNull();
  });

  it('suggests long-tail keywords when incumbents are all well kept and no newcomer gets in', () => {
    const a = analyzeIdea(
      [app('A', 50_000, 4.8, '2015-01-01', '2026-12-01'), app('B', 40_000, 4.8, '2016-01-01', '2026-11-01'), app('C', 30_000, 4.7, '2017-01-01', '2026-10-15')],
      'x',
      now,
    );
    expect(a.concentration).toBe('moderate');
    expect(a.tips).toEqual(['crowdedFresh', 'differentiate']);
  });

  it('handles an empty sample', () => {
    const a = analyzeIdea([], 'x', now);
    expect(a.leader).toBeNull();
    expect(a.medianLaunchYear).toBeNull();
    expect(a.sample).toBe(0);
  });
});
