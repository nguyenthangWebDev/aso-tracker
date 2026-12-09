import { describe, expect, it } from 'vitest';
import { parseRankCheckSearch, rankCheckCacheKey, rankCheckSearchUrl, rankOf, validateRankCheck } from '../src/lib/rank-check';

describe('validateRankCheck', () => {
  it('normalizes the keyword and accepts no app', () => {
    expect(validateRankCheck({ keyword: '  Habit   Tracker ', country: 'US' })).toEqual({
      ok: true,
      input: { term: 'habit tracker', country: 'us', appId: null },
    });
  });
  it('reads an App Store link or bare id', () => {
    const r = validateRankCheck({ keyword: 'x', country: 'vn', app: 'https://apps.apple.com/us/app/habitkit/id6443918070' });
    expect(r).toEqual({ ok: true, input: { term: 'x', country: 'vn', appId: '6443918070' } });
    expect(validateRankCheck({ keyword: 'x', country: 'us', app: 'id123456' })).toMatchObject({ ok: true, input: { appId: '123456' } });
  });
  it('rejects bad input', () => {
    expect(validateRankCheck({ keyword: '   ', country: 'us' })).toEqual({ ok: false, error: 'keyword' });
    expect(validateRankCheck({ keyword: 'a'.repeat(101), country: 'us' })).toEqual({ ok: false, error: 'keyword' });
    expect(validateRankCheck({ keyword: 'x', country: 'zz' })).toEqual({ ok: false, error: 'country' });
    expect(validateRankCheck({ keyword: 'x', country: 'us', app: 'not a link' })).toEqual({ ok: false, error: 'app' });
    expect(validateRankCheck({ keyword: 'x', country: 'us', app: 'com.roehl.habitkit' })).toEqual({ ok: false, error: 'android' });
    expect(validateRankCheck({ keyword: 42, country: 'us' })).toEqual({ ok: false, error: 'keyword' });
  });
});

describe('parseRankCheckSearch / rankOf', () => {
  const json = {
    results: [
      { trackId: 11, trackName: 'One', artistName: 'Dev A', artworkUrl100: 'https://i/1.png', averageUserRating: 4.5, userRatingCount: 120 },
      null,
      { trackName: 'no id' },
      { trackId: '22', sellerName: 'Dev B' },
    ],
  };
  it('keeps order and skips rows without an id', () => {
    const items = parseRankCheckSearch(json);
    expect(items.map((i) => i.id)).toEqual(['11', '22']);
    expect(items[0]).toEqual({ id: '11', name: 'One', developer: 'Dev A', icon: 'https://i/1.png', rating: 4.5, ratings: 120 });
    expect(items[1]).toMatchObject({ name: '22', developer: 'Dev B', icon: null, rating: null });
    expect(rankOf(items, '22')).toBe(2);
    expect(rankOf(items, '33')).toBeNull();
  });
  it('throws on a malformed body', () => {
    expect(() => parseRankCheckSearch({})).toThrow();
    expect(() => parseRankCheckSearch(null)).toThrow();
  });
});

describe('urls', () => {
  it('builds the search url and a cache key', () => {
    expect(rankCheckSearchUrl('habit tracker', 'us')).toBe(
      'https://itunes.apple.com/search?term=habit+tracker&country=us&entity=software&limit=200',
    );
    expect(rankCheckCacheKey('habit tracker', 'us')).toBe('https://rank-check.cache/v1/ios/us/habit%20tracker');
  });
});
