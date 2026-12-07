import { describe, expect, it } from 'vitest';
import { CHART_CATEGORIES, CHART_COUNTRIES, chartMovement, getChartCategory } from '@aso/shared';
import { iosChartUrl, isMissingAndroidChart, parseAndroidChart, parseIosChart, planChartJobs } from '../src/charts';
import rss from './fixtures/appstore-rss.json';
import gplay from './fixtures/gplay-search.json';

describe('top charts', () => {
  it('builds App Store RSS urls', () => {
    expect(iosChartUrl('us', 'free', 6007)).toBe('https://itunes.apple.com/us/rss/topfreeapplications/limit=100/genre=6007/json');
    expect(iosChartUrl('vn', 'grossing', null, 50)).toBe('https://itunes.apple.com/vn/rss/topgrossingapplications/limit=50/json');
  });

  it('parses App Store RSS (skips broken entries, takes the largest icon)', () => {
    expect(parseIosChart(rss)).toEqual([
      { id: '6448311069', name: 'ChatGPT', developer: 'OpenAI OpCo, LLC', icon: 'https://x/100.png' },
      { id: '422689480', name: 'Gmail - Email by Google', developer: 'Google', icon: 'https://x/g100.png' },
    ]);
  });

  it('handles single-entry and empty feeds', () => {
    const one = { feed: { entry: { 'im:name': { label: 'A' }, id: { attributes: { 'im:id': '1' } } } } };
    expect(parseIosChart(one)).toEqual([{ id: '1', name: 'A', developer: null, icon: null }]);
    expect(parseIosChart({ feed: {} })).toEqual([]);
    expect(() => parseIosChart({})).toThrow();
  });

  it('parses Google Play list results', () => {
    expect(parseAndroidChart(gplay).map((i) => i.id)).toEqual(['com.whatsapp', 'org.telegram.messenger', 'org.thoughtcrime.securesms']);
    expect(() => parseAndroidChart(null)).toThrow();
  });

  it('recognises a chart Google Play does not publish', () => {
    expect(isMissingAndroidChart(new TypeError("Cannot read properties of undefined (reading 'fantasy-land/map')"))).toBe(true);
    expect(isMissingAndroidChart(new Error('Error requesting Google Play: 503'))).toBe(false);
  });

  it('plans every combination', () => {
    const jobs = planChartJobs();
    expect(jobs).toHaveLength(2 * CHART_COUNTRIES.length * CHART_CATEGORIES.length * 3);
    expect(new Set(jobs.map((j) => `${j.platform}${j.country}${j.category.id}${j.chart}`)).size).toBe(jobs.length);
  });

  it('computes movement vs yesterday', () => {
    const prev = [{ id: 'a' }, { id: 'b' }, { id: 'c' }].map((x) => ({ ...x, name: x.id, developer: null, icon: null }));
    expect(chartMovement('c', 1, prev)).toEqual({ kind: 'up', by: 2 });
    expect(chartMovement('a', 3, prev)).toEqual({ kind: 'down', by: 2 });
    expect(chartMovement('b', 2, prev)).toEqual({ kind: 'same' });
    expect(chartMovement('z', 1, prev)).toEqual({ kind: 'new' });
    expect(chartMovement('a', 1, null)).toEqual({ kind: 'unknown' });
    expect(getChartCategory('nope').id).toBe('all');
  });
});
