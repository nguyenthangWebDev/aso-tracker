// App Store data via the iTunes Search API (free, no key, ~20 req/min/IP).

import { fetchWithTimeout, isRetryableStatus, RetryableError } from './rate-limit';
import type { AppMetadata } from './types';

export const IOS_SEARCH_LIMIT = 200;
const USER_AGENT = 'Mozilla/5.0 (compatible; ASOTrackerBot/1.0)';

export function iosSearchUrl(term: string, country: string): string {
  const p = new URLSearchParams({
    term,
    country,
    entity: 'software',
    limit: String(IOS_SEARCH_LIMIT),
  });
  return `https://itunes.apple.com/search?${p.toString()}`;
}

export function iosLookupUrl(id: string, country: string): string {
  return `https://itunes.apple.com/lookup?${new URLSearchParams({ id, country }).toString()}`;
}

function resultsOf(json: unknown): unknown[] {
  if (typeof json !== 'object' || json === null) throw new Error('iTunes: response is not an object');
  const results = (json as { results?: unknown }).results;
  if (!Array.isArray(results)) throw new Error('iTunes: missing results[]');
  return results;
}

/** Ordered list of app ids (as strings) from an iTunes search response. */
export function parseIosSearch(json: unknown): string[] {
  const ids: string[] = [];
  for (const r of resultsOf(json)) {
    const id = (r as { trackId?: unknown } | null)?.trackId;
    if (typeof id === 'number' || typeof id === 'string') ids.push(String(id));
  }
  return ids;
}

export function parseIosLookup(json: unknown): AppMetadata | null {
  const first = resultsOf(json)[0] as Record<string, unknown> | undefined;
  if (!first || typeof first.trackName !== 'string') return null;
  const str = (v: unknown) => (typeof v === 'string' && v ? v : null);
  return {
    name: first.trackName,
    iconUrl: str(first.artworkUrl512) ?? str(first.artworkUrl100) ?? str(first.artworkUrl60),
    developer: str(first.artistName) ?? str(first.sellerName),
  };
}

async function getJson(url: string): Promise<unknown> {
  const res = await fetchWithTimeout(url, 20_000, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } });
  if (!res.ok) {
    const msg = `iTunes HTTP ${res.status}`;
    if (isRetryableStatus(res.status)) throw new RetryableError(msg, res.status);
    throw new Error(msg);
  }
  try {
    // iTunes sometimes answers with text/javascript; parse the text ourselves.
    return JSON.parse(await res.text());
  } catch {
    throw new RetryableError('iTunes: invalid JSON');
  }
}

export async function searchIos(term: string, country: string): Promise<string[]> {
  return parseIosSearch(await getJson(iosSearchUrl(term, country)));
}

export async function lookupIos(id: string, country: string): Promise<AppMetadata | null> {
  return parseIosLookup(await getJson(iosLookupUrl(id, country)));
}
