// Free public rank checker (/keyword-rank-checker): pure helpers, no I/O (tested).
// App Store only — one live iTunes search per (keyword, country), cached 24h.
import { isSupportedCountry, normalizeKeyword, parseStoreInput } from '@aso/shared';

export const RANK_CHECK_LIMIT = 200;
export const RANK_CHECK_CACHE_SECONDS = 86_400;

export interface RankCheckItem {
  id: string;
  name: string;
  developer: string | null;
  icon: string | null;
  rating: number | null;
  ratings: number | null;
}

export type RankCheckError = 'keyword' | 'country' | 'app' | 'android' | 'captcha' | 'rate_limited' | 'busy' | 'store';

export interface RankCheckInput {
  term: string;
  country: string;
  /** iOS app id to look for, when the visitor gave one. */
  appId: string | null;
}

export interface RankCheckResponse {
  ok: true;
  term: string;
  country: string;
  checkedAt: string;
  cached: boolean;
  items: RankCheckItem[];
  /** Only when an app was given: 1-based rank or null (not in the top RANK_CHECK_LIMIT). */
  app: { id: string; rank: number | null } | null;
}

export function validateRankCheck(raw: { keyword?: unknown; country?: unknown; app?: unknown }):
  | { ok: true; input: RankCheckInput }
  | { ok: false; error: RankCheckError } {
  const term = typeof raw.keyword === 'string' ? normalizeKeyword(raw.keyword) : '';
  if (!term || term.length > 100) return { ok: false, error: 'keyword' };
  const country = typeof raw.country === 'string' ? raw.country.toLowerCase() : '';
  if (!isSupportedCountry(country)) return { ok: false, error: 'country' };
  const appRaw = typeof raw.app === 'string' ? raw.app.trim() : '';
  if (!appRaw) return { ok: true, input: { term, country, appId: null } };
  if (appRaw.length > 500) return { ok: false, error: 'app' };
  const parsed = parseStoreInput(appRaw);
  if (!parsed) return { ok: false, error: 'app' };
  if (parsed.platform !== 'ios') return { ok: false, error: 'android' };
  return { ok: true, input: { term, country, appId: parsed.storeId } };
}

export function rankCheckSearchUrl(term: string, country: string): string {
  return rankCheckSearchUrls(term, country)[0]!;
}

/**
 * Same iTunes search behind different front doors. iTunes rate-limits (429/403) some shared
 * Cloudflare egress IPs per host, so the API falls through this list in order.
 */
export function rankCheckSearchUrls(term: string, country: string): string[] {
  const q = new URLSearchParams({ term, country, entity: 'software', limit: String(RANK_CHECK_LIMIT) }).toString();
  return [
    `https://itunes.apple.com/search?${q}`,
    `https://ax.itunes.apple.com/WebObjects/MZStoreServices.woa/wa/wsSearch?${q}`,
    `https://itunes.apple.com/WebObjects/MZStoreServices.woa/wa/wsSearch?${q}`,
  ];
}

const str = (v: unknown) => (typeof v === 'string' && v ? v : null);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Ordered, compact result list from an iTunes search response; throws on a malformed body. */
export function parseRankCheckSearch(json: unknown): RankCheckItem[] {
  const results = (json as { results?: unknown } | null)?.results;
  if (!Array.isArray(results)) throw new Error('iTunes: missing results[]');
  const items: RankCheckItem[] = [];
  for (const r of results as Array<Record<string, unknown> | null>) {
    const id = r?.trackId;
    if (!r || (typeof id !== 'number' && typeof id !== 'string')) continue;
    items.push({
      id: String(id),
      name: str(r.trackName) ?? String(id),
      developer: str(r.artistName) ?? str(r.sellerName),
      icon: str(r.artworkUrl100) ?? str(r.artworkUrl60),
      rating: num(r.averageUserRating),
      ratings: num(r.userRatingCount),
    });
  }
  return items.slice(0, RANK_CHECK_LIMIT);
}

/** 1-based position of the app in the results, or null. */
export function rankOf(items: readonly RankCheckItem[], appId: string): number | null {
  const i = items.findIndex((x) => x.id === appId);
  return i === -1 ? null : i + 1;
}

/** Cache key URL (Cache API needs a URL; never fetched). */
export function rankCheckCacheKey(term: string, country: string): string {
  return `https://rank-check.cache/v1/ios/${country}/${encodeURIComponent(term)}`;
}
