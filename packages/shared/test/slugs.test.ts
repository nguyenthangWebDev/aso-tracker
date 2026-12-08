import { describe, expect, it } from 'vitest';
import { CHART_CATEGORIES, CHART_COUNTRIES } from '../src/charts';
import {
  chartCategoryFromSlug,
  chartCountryFromSlug,
  chartPath,
  chartTypeFromSlug,
  countrySlug,
  ideaPath,
  ideaSlug,
  keywordTitle,
  storeFromSlug,
} from '../src/slugs';
import { IDEA_SEEDS } from '../src/ideas';

describe('slugs', () => {
  it('builds and parses chart paths', () => {
    expect(chartPath('ios', 'jp', 'games', 'grossing')).toBe('/top-charts/app-store/japan/games/top-grossing');
    expect(chartPath('android', 'gb')).toBe('/top-charts/google-play/united-kingdom');
    expect(storeFromSlug('google-play')).toBe('android');
    expect(storeFromSlug('x')).toBeNull();
    expect(chartCountryFromSlug('south-korea')).toBe('kr');
    expect(chartCategoryFromSlug('health-fitness')?.id).toBe('health-fitness');
    expect(chartTypeFromSlug('top-paid')).toBe('paid');
    expect(chartTypeFromSlug('paid')).toBeNull();
  });

  it('every chart country and category round-trips', () => {
    for (const c of CHART_COUNTRIES) expect(chartCountryFromSlug(countrySlug(c))).toBe(c);
    for (const c of CHART_CATEGORIES) expect(chartCategoryFromSlug(c.id)).toBe(c);
  });

  it('idea slugs are unique and url-safe', () => {
    const slugs = IDEA_SEEDS.map((s) => ideaSlug(s.keyword));
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.every((s) => /^[a-z0-9-]+$/.test(s))).toBe(true);
    expect(ideaPath('ios', 'qr code generator')).toBe('/ideas/app-store/qr-code-generator');
    expect(keywordTitle('ai headshot')).toBe('AI Headshot');
  });
});
