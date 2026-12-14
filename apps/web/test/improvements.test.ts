import { describe, expect, it } from 'vitest';
import type { AppDetails } from '@aso/shared';
import { improvementPlan } from '../src/lib/improvements';

const details = (over: Partial<AppDetails> = {}): AppDetails => ({
  v: 1,
  screenshots: ['https://a/1', 'https://a/2', 'https://a/3', 'https://a/4', 'https://a/5'],
  description: 'x'.repeat(500),
  summary: null,
  histogram: { '1': 10, '2': 5, '3': 10, '4': 25, '5': 50 },
  priceText: null,
  iap: null,
  iapRange: null,
  ads: null,
  contentRating: null,
  version: null,
  updated: '2026-12-01',
  ...over,
});
const today = '2026-12-14';

describe('improvementPlan', () => {
  it('returns nothing for a healthy app', () => {
    expect(improvementPlan({ pain: { n: 100, counts: { ads: 5 } }, genreAvg: null, details: details(), today })).toEqual([]);
  });

  it('ranks a complaint above the category average first', () => {
    const plan = improvementPlan({
      pain: { n: 100, counts: { ads: 30, bugs: 35 } },
      genreAvg: { ads: 10, bugs: 34 },
      details: details(),
      today,
    });
    expect(plan[0]).toEqual({ kind: 'topic', topic: 'ads', pct: 30, avg: 10 });
    expect(plan[1]).toEqual({ kind: 'topic', topic: 'bugs', pct: 35, avg: 34 });
  });

  it('ignores app shares from too few reviews', () => {
    expect(improvementPlan({ pain: { n: 10, counts: { ads: 9 } }, genreAvg: null, details: null, today })).toEqual([]);
  });

  it('flags low stars, stale updates, few screenshots and short descriptions', () => {
    const plan = improvementPlan({
      pain: null,
      genreAvg: null,
      details: details({
        histogram: { '1': 40, '2': 5, '3': 5, '4': 10, '5': 40 },
        updated: '2026-09-01',
        screenshots: ['https://a/1', 'https://a/1', 'https://a/2'],
        description: 'short',
      }),
      today,
    });
    expect(plan).toEqual([{ kind: 'lowStar', pct: 40 }, { kind: 'stale', days: 104 }, { kind: 'fewShots', n: 2 }, { kind: 'shortDesc' }]);
  });

  it('keeps at most five items', () => {
    const plan = improvementPlan({
      pain: { n: 100, counts: { ads: 20, bugs: 20, ux: 20, price: 20, login: 20, support: 20 } },
      genreAvg: null,
      details: null,
      today,
    });
    expect(plan).toHaveLength(5);
  });
});
