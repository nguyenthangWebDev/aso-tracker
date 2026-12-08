import { describe, expect, it } from 'vitest';
import { IDEA_SEEDS, ideaLabel, scoreNiche, scoreParts, type NicheApp } from '../src/ideas';

const now = new Date('2026-12-08T00:00:00Z');
const app = (o: Partial<NicheApp>): NicheApp => ({
  id: Math.random().toString(),
  name: 'x',
  developer: null,
  icon: null,
  rating: 4.5,
  ratingCount: 10_000,
  released: '2018-01-01',
  updated: '2026-11-01',
  ...o,
});

describe('scoreNiche', () => {
  it('rewards demand + newcomers + weak ratings + neglect', () => {
    const hot = scoreNiche(
      [
        app({ ratingCount: 80_000, rating: 4.0, released: '2026-03-01' }),
        app({ ratingCount: 60_000, rating: 4.1, released: '2025-12-01' }),
        app({ ratingCount: 50_000, rating: 4.2, updated: '2024-06-01' }),
        app({ ratingCount: 40_000, rating: 3.9, updated: '2024-01-01' }),
        app({ ratingCount: 30_000, rating: 4.3, released: '2025-09-01' }),
      ],
      now,
    );
    expect(hot.metrics).toMatchObject({ medianRatings: 50_000, newEntrants: 3, stale: 2, sample: 5 });
    expect(hot.score).toBeGreaterThanOrEqual(70);
    expect(ideaLabel(hot.score).tone).toBe('hot');
    expect(hot.reasons.join(' ')).toMatch(/3\/5 top apps launched/);
  });

  it('scores an entrenched, well-rated niche low', () => {
    const crowded = scoreNiche(Array.from({ length: 5 }, () => app({ ratingCount: 900_000, rating: 4.8 })), now);
    expect(crowded.metrics.newEntrants).toBe(0);
    expect(crowded.score).toBeLessThan(45);
    expect(crowded.reasons.join(' ')).toMatch(/entrenched/);
  });

  it('labels scores by calibrated bands', () => {
    expect([50, 44, 38, 30].map((x) => ideaLabel(x).label)).toEqual(['Hot', 'Promising', 'Possible', 'Crowded']);
  });

  it('caps niches without demand', () => {
    const tiny = scoreNiche(Array.from({ length: 5 }, () => app({ ratingCount: 20, rating: 3.5, released: '2026-06-01' })), now);
    expect(tiny.score).toBeLessThanOrEqual(30);
  });

  it('ignores unrated apps (0★, 0 ratings) in the average', () => {
    const r = scoreNiche([app({ rating: 4.9 }), app({ rating: 4.7 }), app({ rating: 0, ratingCount: 0 })], now);
    expect(r.metrics.avgRating).toBe(4.8);
  });

  it('keeps small niches out of the Hot/Promising bands', () => {
    const small = scoreNiche(Array.from({ length: 5 }, () => app({ ratingCount: 650, rating: 3.9, released: '2026-05-01', updated: '2024-01-01' })), now);
    expect(small.score).toBeLessThanOrEqual(41);
  });

  it('score parts add up to the score (before demand caps)', () => {
    const r = scoreNiche([app({ ratingCount: 80_000, rating: 4.0, released: '2026-03-01' }), app({ ratingCount: 30_000, rating: 4.4, updated: '2024-01-01' })], now);
    const sum = scoreParts(r.metrics).reduce((s, p) => s + p.value, 0);
    expect(Math.abs(sum - r.score)).toBeLessThanOrEqual(2);
  });

  it('handles empty results', () => {
    expect(scoreNiche([], now).score).toBeLessThanOrEqual(30);
  });

  it('seed keywords are unique and normalized', () => {
    const k = IDEA_SEEDS.map((s) => s.keyword);
    expect(new Set(k).size).toBe(k.length);
    expect(k.every((x) => x === x.toLowerCase().trim())).toBe(true);
  });
});
