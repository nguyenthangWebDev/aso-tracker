import { describe, expect, it } from 'vitest';
import { iosSearchUrl, parseIosLookup, parseIosSearch } from '../src/ios';
import { parseAndroidSearch } from '../src/android';
import search from './fixtures/itunes-search.json';
import lookup from './fixtures/itunes-lookup.json';
import gplaySearch from './fixtures/gplay-search.json';

describe('iOS', () => {
  it('builds the search URL', () => {
    expect(iosSearchUrl('photo editor', 'vn')).toBe(
      'https://itunes.apple.com/search?term=photo+editor&country=vn&entity=software&limit=200',
    );
  });

  it('parses search results in order, ids as strings', () => {
    expect(parseIosSearch(search)).toEqual(['310633997', '686449807', '874139669', '454638411']);
  });

  it('parses lookup and prefers the largest icon', () => {
    expect(parseIosLookup(lookup)).toEqual({
      name: 'WhatsApp Messenger',
      iconUrl: 'https://is1-ssl.mzstatic.com/image/512.png',
      developer: 'WhatsApp Inc.',
    });
  });

  it('returns null for empty lookup and throws on garbage', () => {
    expect(parseIosLookup({ resultCount: 0, results: [] })).toBeNull();
    expect(() => parseIosSearch({ nope: true })).toThrow();
    expect(() => parseIosSearch(null)).toThrow();
  });
});

describe('Android', () => {
  it('parses search results', () => {
    expect(parseAndroidSearch(gplaySearch)).toEqual([
      'com.whatsapp',
      'org.telegram.messenger',
      'org.thoughtcrime.securesms',
    ]);
    expect(() => parseAndroidSearch({})).toThrow();
  });
});
