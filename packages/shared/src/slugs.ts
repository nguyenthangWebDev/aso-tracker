// Human-readable URL slugs for the public programmatic pages
// (/top-charts/<store>/<country>/<category>/<chart>, /ideas/<store>/<idea>).

import { CHART_CATEGORIES, CHART_COUNTRIES, type ChartCategory, type ChartType } from './charts';
import { countryName } from './countries';
import type { PlatformValue } from './database.types';

export const STORE_SLUGS: Record<PlatformValue, string> = { ios: 'app-store', android: 'google-play' };
export const STORE_NAMES: Record<PlatformValue, string> = { ios: 'App Store', android: 'Google Play' };
export const CHART_SLUGS: Record<ChartType, string> = { free: 'top-free', paid: 'top-paid', grossing: 'top-grossing' };
export const CHART_NAMES: Record<ChartType, string> = { free: 'Top Free', paid: 'Top Paid', grossing: 'Top Grossing' };

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-');

export function countrySlug(code: string): string {
  return slugify(countryName(code));
}

export function storeFromSlug(slug: string): PlatformValue | null {
  return slug === 'app-store' ? 'ios' : slug === 'google-play' ? 'android' : null;
}

export function chartCountryFromSlug(slug: string): string | null {
  return CHART_COUNTRIES.find((c) => countrySlug(c) === slug) ?? null;
}

export function chartCategoryFromSlug(slug: string): ChartCategory | null {
  return CHART_CATEGORIES.find((c) => c.id === slug) ?? null;
}

export function chartTypeFromSlug(slug: string): ChartType | null {
  return (Object.keys(CHART_SLUGS) as ChartType[]).find((k) => CHART_SLUGS[k] === slug) ?? null;
}

export function chartPath(platform: PlatformValue, country?: string, category?: string, chart?: ChartType): string {
  let p = `/top-charts/${STORE_SLUGS[platform]}`;
  if (country) p += `/${countrySlug(country)}`;
  if (country && category) p += `/${category}`;
  if (country && category && chart) p += `/${CHART_SLUGS[chart]}`;
  return p;
}

export function ideaSlug(keyword: string): string {
  return slugify(keyword);
}

export function ideaPath(platform: PlatformValue, keyword: string): string {
  return `/ideas/${STORE_SLUGS[platform]}/${ideaSlug(keyword)}`;
}

/** Title-case a keyword, keeping common acronyms upper-case ("ai headshot" → "AI Headshot"). */
export function keywordTitle(k: string): string {
  const ACRONYMS: Record<string, string> = { ai: 'AI', pdf: 'PDF', qr: 'QR', gif: 'GIF', upi: 'UPI', gst: 'GST' };
  return k
    .split(' ')
    .map((w) => ACRONYMS[w] ?? w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
