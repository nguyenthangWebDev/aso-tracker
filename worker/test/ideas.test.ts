import { describe, expect, it } from 'vitest';
import { parseAndroidApp, parseIosNiche } from '../src/ideas';

describe('idea collectors', () => {
  it('parses iTunes search results with ratings and dates', () => {
    const apps = parseIosNiche({
      results: [
        { trackId: 1, trackName: 'A', artistName: 'Dev', averageUserRating: 4.6, userRatingCount: 1200, releaseDate: '2025-02-01T08:00:00Z', currentVersionReleaseDate: '2026-11-01T08:00:00Z', artworkUrl100: 'https://x/a.png' },
        { trackName: 'no id' },
      ],
    });
    expect(apps).toEqual([
      { id: '1', name: 'A', developer: 'Dev', icon: 'https://x/a.png', rating: 4.6, ratingCount: 1200, released: '2025-02-01T08:00:00Z', updated: '2026-11-01T08:00:00Z' },
    ]);
    expect(() => parseIosNiche({})).toThrow();
  });

  it('parses a Google Play app()', () => {
    const a = parseAndroidApp({ appId: 'com.x', title: 'X', developer: 'D', icon: 'i', score: 4.2, ratings: 900, released: 'Jan 5, 2020', updated: Date.UTC(2026, 0, 2), maxInstalls: 123456 });
    expect(a).toMatchObject({ id: 'com.x', rating: 4.2, ratingCount: 900, installs: 123456, updated: '2026-01-02T00:00:00.000Z' });
    expect(a.released?.startsWith('2020-01-0')).toBe(true);
    expect(parseAndroidApp({ appId: 'y', title: 'Y' })).toMatchObject({ rating: null, ratingCount: 0, released: null });
  });
});
