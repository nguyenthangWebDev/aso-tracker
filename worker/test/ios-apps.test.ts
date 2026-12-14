import { describe, expect, it } from 'vitest';
import { lowStarTexts, toIosRow } from '../src/ios-apps';

describe('toIosRow', () => {
  it('maps an iTunes lookup result', () => {
    const r = toIosRow(
      { trackId: 6443918070, trackName: 'Habit Tracker', artistName: 'Dev', artworkUrl100: 'https://x/y.png', releaseDate: '2022-11-26T08:00:00Z', userRatingCount: 2696, averageUserRating: 4.84162, primaryGenreName: 'Productivity', price: 0 },
      '2026-12-14',
    );
    expect(r).toMatchObject({ app_id: '6443918070', released: '2022-11-26', ratings: 2696, score: 4.84, free: true, genre: 'Productivity' });
  });
  it('rejects junk and non-https icons', () => {
    expect(toIosRow(null, 'd')).toBeNull();
    expect(toIosRow({ trackId: 1, trackName: 'x' }, 'd')).toBeNull();
    expect(toIosRow({ trackId: 12345, trackName: 'App', artworkUrl100: 'http://x' }, 'd')?.icon).toBeNull();
    expect(toIosRow({ trackId: 12345, trackName: 'App', price: 2.99 }, 'd')?.free).toBe(false);
  });
});

describe('lowStarTexts', () => {
  const entry = (rating: string, text: string) => ({ 'im:rating': { label: rating }, content: { label: text } });
  it('keeps only 1–2 star reviews', () => {
    expect(lowStarTexts({ feed: { entry: [entry('5', 'great'), entry('1', 'too many ads'), entry('2', 'crashes')] } })).toEqual(['too many ads', 'crashes']);
  });
  it('handles missing feed or a single entry', () => {
    expect(lowStarTexts({})).toEqual([]);
    expect(lowStarTexts({ feed: { entry: entry('1', 'bad') } })).toEqual(['bad']);
  });
});
