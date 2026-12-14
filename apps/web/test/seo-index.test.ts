import { describe, expect, it } from 'vitest';
import { chartCountryIndexable, chartIndexable, ideaIndexable, indexedAlternates } from '../src/lib/seo-index';

describe('seo-index', () => {
  it('indexes English charts for every country, translations only for their own country', () => {
    expect(chartCountryIndexable('en', 'br')).toBe(true);
    expect(chartCountryIndexable('vi', 'vn')).toBe(true);
    expect(chartCountryIndexable('vi', 'us')).toBe(false);
    expect(chartCountryIndexable('ja', 'jp')).toBe(true);
    expect(chartCountryIndexable('hi', 'in')).toBe(true);
    expect(chartCountryIndexable('zh', 'us')).toBe(false);
  });

  it('keeps per-category Top Paid and thin charts out of the index', () => {
    expect(chartIndexable('en', 'us', 'all', 'paid', 100)).toBe(true);
    expect(chartIndexable('en', 'us', 'finance', 'grossing', 100)).toBe(true);
    expect(chartIndexable('en', 'br', 'business', 'paid', 100)).toBe(false);
    expect(chartIndexable('en', 'de', 'games', 'free', 9)).toBe(false);
    expect(chartIndexable('en', 'de', 'games', 'free', 0)).toBe(false);
    expect(chartIndexable('vi', 'us', 'finance', 'grossing', 100)).toBe(false);
    expect(chartIndexable('vi', 'vn', 'finance', 'grossing', 100)).toBe(true);
  });

  it('indexes idea pages in English only', () => {
    expect(ideaIndexable('en')).toBe(true);
    expect(ideaIndexable('vi')).toBe(false);
  });

  it('lists hreflang alternates only for indexable languages', () => {
    const p = '/top-charts/app-store/vietnam';
    expect(indexedAlternates(p, (l) => chartCountryIndexable(l, 'vn'))).toEqual({
      en: p,
      vi: `/vi${p}`,
      'x-default': p,
    });
    expect(indexedAlternates('/ideas/app-store/x', ideaIndexable)).toEqual({ en: '/ideas/app-store/x', 'x-default': '/ideas/app-store/x' });
  });
});
