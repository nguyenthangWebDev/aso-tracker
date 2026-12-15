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
    expect(classifyReview('nice')).toEqual([]);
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

import { iosDetails, playDetails } from '../src/play';
describe('details builders', () => {
  it('playDetails keeps https screenshots, histogram and signals', () => {
    const d = playDetails({
      screenshots: ['https://a/1', 'https://a/1', 'http://bad', 5],
      description: 'x'.repeat(900),
      histogram: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 },
      offersIAP: true,
      IAPRange: '$0.99 - $9.99',
      adSupported: false,
      updated: 1796815122000,
    });
    expect(d.screenshots).toEqual(['https://a/1']);
    expect(d.description.length).toBe(700);
    expect(d.histogram?.['5']).toBe(5);
    expect(d.iap).toBe(true);
    expect(d.ads).toBe(false);
    expect(d.updated).toBe('2026-12-09');
  });
  it('playDetails tolerates a bare object', () => {
    const d = playDetails({});
    expect(d).toMatchObject({ screenshots: [], histogram: null, iap: null, ads: null, updated: null });
  });
  it('iosDetails reads screenshots and price', () => {
    const d = iosDetails({ screenshotUrls: ['https://s/1.png'], formattedPrice: 'Free', currentVersionReleaseDate: '2026-12-10T15:36:23Z', version: '1.2' });
    expect(d).toMatchObject({ screenshots: ['https://s/1.png'], priceText: 'Free', updated: '2026-12-10', iap: null });
  });
  it('classifies the new topics', () => {
    expect(classifyReview('so slow and drains my battery')).toContain('performance');
    expect(classifyReview('confusing interface, hard to use')).toContain('ux');
    expect(classifyReview('please add an option to export')).toContain('features');
    expect(classifyReview('boring and repetitive')).toContain('content');
  });
});

import { parseAppStoreIap } from '../src/play';

describe('parseAppStoreIap', () => {
  const page = (items: unknown[]) => `<script>{"x":1,"title":"In-App Purchases","summary":"Yes","items":${JSON.stringify(items)},"y":[1]}</script>`;
  it('merges duplicate rows and counts them', () => {
    const rows = [
      { $kind: 'textPair', leadingText: 'Badge', trailingText: '$4.99' },
      { $kind: 'textPair', leadingText: 'Verified', trailingText: '$14.99' },
      { $kind: 'textPair', leadingText: 'Verified', trailingText: '$14.99' },
    ];
    expect(parseAppStoreIap(page(rows))).toEqual([
      { title: 'Badge', price: '$4.99', n: 1 },
      { title: 'Verified', price: '$14.99', n: 2 },
    ]);
  });
  it('handles brackets inside titles and missing sections', () => {
    expect(parseAppStoreIap(page([{ leadingText: 'Pack [10]', trailingText: '$1' }]))[0]?.title).toBe('Pack [10]');
    expect(parseAppStoreIap('<html>nothing</html>')).toEqual([]);
    expect(parseAppStoreIap('"title":"In-App Purchases","items":[oops')).toEqual([]);
  });
});

it('strips NUL and lone surrogates from details strings', () => {
  const d = playDetails({ description: 'a\u0000b\ud800c', summary: 'ok' });
  expect(d.description).toBe('abc');
});

import { deepClean } from '../src/play';
it('deepClean strips bad characters in nested values', () => {
  expect(deepClean({ a: 'x\u0000y', b: ['ok\ud83d', { c: 'fine 😀' }], n: 3 })).toEqual({ a: 'xy', b: ['ok', { c: 'fine 😀' }], n: 3 });
});
