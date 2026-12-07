import { describe, expect, it } from 'vitest';
import { normalizeKeyword, parseKeywordList } from '../src/keywords';
import { getPlan, PLANS } from '../src/plans';
import { addDays, utcToday } from '../src/dates';
import { fetchAllPages, chunk } from '../src/pagination';
import { countryFlag, isSupportedCountry } from '../src/countries';

describe('normalizeKeyword', () => {
  it('trims, collapses spaces and lowercases', () => {
    expect(normalizeKeyword('  Photo   EDITOR\t')).toBe('photo editor');
    expect(normalizeKeyword('Chỉnh  Sửa Ảnh')).toBe('chỉnh sửa ảnh');
  });
});

describe('parseKeywordList', () => {
  it('splits lines and commas, dedupes, drops empty and too long', () => {
    const long = 'a'.repeat(101);
    const { keywords, rejected } = parseKeywordList(`Photo editor\n\nphoto  EDITOR, collage\r\n${long}\n`);
    expect(keywords).toEqual(['photo editor', 'collage']);
    expect(rejected).toEqual([long]);
  });
});

describe('plans', () => {
  it('falls back to free', () => {
    expect(getPlan('pro')).toBe(PLANS.pro);
    expect(getPlan('enterprise')).toBe(PLANS.free);
    expect(getPlan(null)).toBe(PLANS.free);
  });
});

describe('dates', () => {
  it('uses UTC', () => {
    expect(utcToday(new Date('2026-03-01T23:30:00-05:00'))).toBe('2026-03-02');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
  });
});

describe('fetchAllPages', () => {
  it('requests pages until a short page', async () => {
    const rows = Array.from({ length: 25 }, (_, i) => i);
    const calls: Array<[number, number]> = [];
    const result = await fetchAllPages(async (from, to) => {
      calls.push([from, to]);
      return { data: rows.slice(from, to + 1), error: null };
    }, 10);
    expect(result).toEqual(rows);
    expect(calls).toEqual([[0, 9], [10, 19], [20, 29]]);
  });

  it('throws on error', async () => {
    await expect(fetchAllPages(async () => ({ data: null, error: { message: 'boom' } }))).rejects.toThrow('boom');
  });

  it('chunks arrays', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });
});

describe('countries', () => {
  it('validates and makes flags', () => {
    expect(isSupportedCountry('vn')).toBe(true);
    expect(isSupportedCountry('VN')).toBe(false);
    expect(isSupportedCountry('zz')).toBe(false);
    expect(countryFlag('us')).toBe('🇺🇸');
  });
});
