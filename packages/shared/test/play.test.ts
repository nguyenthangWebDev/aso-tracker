import { describe, expect, it } from 'vitest';
import { classifyReview, compactNumber, installsPerDay, isRising, mergePain, painShare, parseReleased, summarizePain } from '../src/play';

describe('play helpers', () => {
  it('parses Play release dates', () => {
    expect(parseReleased('Nov 25, 2022')).toBe('2022-11-25');
    expect(parseReleased('Aug 3, 2026')).toBe('2026-08-03');
    expect(parseReleased(undefined)).toBeNull();
    expect(parseReleased('soon')).toBeNull();
  });
  it('installs per day', () => {
    expect(installsPerDay(730_000, "2026-01-01", "2026-01-11")).toBe(73_000);
    expect(installsPerDay(1000, '2026-01-01', '2026-01-01')).toBe(1000); // age floor of 1 day
    expect(installsPerDay(1000, null, '2026-01-01')).toBeNull();
    expect(installsPerDay(1000, '2026-02-01', '2026-01-01')).toBeNull();
  });
  it('isRising needs a young age and traction', () => {
    expect(isRising({ released: '2026-10-01', max_installs: 50_000 }, '2026-12-13')).toBe(true);
    expect(isRising({ released: '2026-10-01', max_installs: 500 }, '2026-12-13')).toBe(false);
    expect(isRising({ released: '2020-10-01', max_installs: 5_000_000 }, '2026-12-13')).toBe(false);
    expect(isRising({ released: null, max_installs: 5_000_000 }, '2026-12-13')).toBe(false);
  });
  it('compact numbers', () => {
    expect(compactNumber(1_600_000)).toBe('1.6M');
    expect(compactNumber(850_000)).toBe('850K');
    expect(compactNumber(2_000_000)).toBe('2M');
    expect(compactNumber(42)).toBe('42');
  });
  it('classifies low-star reviews by topic', () => {
    expect(classifyReview('Too many ads and it keeps crashing')).toEqual(expect.arrayContaining(['ads', 'bugs']));
    expect(classifyReview('Charged me after the free trial, cancel subscription')).toContain('subscription');
    expect(classifyReview('boring')).toEqual([]);
  });
  it('summarises and merges', () => {
    const a = summarizePain(['ads ads', 'crash', '', 'fine']);
    expect(a.n).toBe(3);
    expect(a.counts.ads).toBe(1);
    const m = mergePain([a, null, { n: 97, counts: { ads: 29 } }]);
    expect(m.n).toBe(100);
    expect(painShare(m, 'ads')).toBe(30);
    expect(painShare(a, 'ads')).toBeNull(); // too few reviews
  });
});

import { parseIosReleased } from '../src/play';
describe('parseIosReleased', () => {
  it('takes the date part of iTunes releaseDate', () => {
    expect(parseIosReleased('2022-11-26T08:00:00Z')).toBe('2022-11-26');
    expect(parseIosReleased('nope')).toBeNull();
    expect(parseIosReleased(undefined)).toBeNull();
  });
});
