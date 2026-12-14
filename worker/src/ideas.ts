// Collect the top results of each idea niche and score them.

import gplay from 'google-play-scraper';
import { gplayCall } from './android';
import { IDEA_TOP_APPS, type NicheApp } from '@aso/shared';
import { fetchWithTimeout, isRetryableStatus, RetryableError } from './rate-limit';

const str = (v: unknown) => (typeof v === 'string' && v ? v : null);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** iTunes search results already carry ratings and dates — one request per niche. */
export function parseIosNiche(json: unknown): NicheApp[] {
  const results = (json as { results?: unknown } | null)?.results;
  if (!Array.isArray(results)) throw new Error('iTunes: missing results[]');
  return (results as Array<Record<string, unknown>>)
    .filter((r) => r.trackId !== undefined && typeof r.trackName === 'string')
    .map((r) => ({
      id: String(r.trackId),
      name: r.trackName as string,
      developer: str(r.artistName),
      icon: str(r.artworkUrl100) ?? str(r.artworkUrl60),
      rating: (num(r.userRatingCount) ?? 0) > 0 ? num(r.averageUserRating) : null,
      ratingCount: num(r.userRatingCount) ?? 0,
      released: str(r.releaseDate),
      updated: str(r.currentVersionReleaseDate),
    }));
}

export async function fetchIosNiche(term: string, country: string): Promise<NicheApp[]> {
  const p = new URLSearchParams({ term, country, entity: 'software', limit: String(IDEA_TOP_APPS + 5) });
  const res = await fetchWithTimeout(`https://itunes.apple.com/search?${p}`, 20_000, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const msg = `iTunes HTTP ${res.status}`;
    if (isRetryableStatus(res.status)) throw new RetryableError(msg, res.status);
    throw new Error(msg);
  }
  return parseIosNiche(JSON.parse(await res.text())).slice(0, IDEA_TOP_APPS);
}

/** google-play-scraper app() → NicheApp (released is "Jan 5, 2020"; updated is ms). */
export function parseAndroidApp(a: Record<string, unknown>): NicheApp {
  const released = str(a.released);
  const releasedIso = released && !Number.isNaN(Date.parse(released)) ? new Date(Date.parse(released)).toISOString() : null;
  const updated = num(a.updated);
  return {
    id: String(a.appId),
    name: String(a.title),
    developer: str(a.developer),
    icon: str(a.icon),
    rating: num(a.score),
    ratingCount: num(a.ratings) ?? 0,
    released: releasedIso,
    updated: updated ? new Date(updated).toISOString() : null,
    installs: num(a.maxInstalls) ?? num(a.minInstalls),
  };
}

export async function searchAndroidIds(term: string, country: string): Promise<string[]> {
  try {
    const r = (await gplayCall((requestOptions) => gplay.search({ term, num: IDEA_TOP_APPS + 5, country, lang: 'en', requestOptions } as never))) as Array<{ appId?: string }>;
    return r.map((x) => x.appId).filter((x): x is string => Boolean(x)).slice(0, IDEA_TOP_APPS);
  } catch (err) {
    throw new RetryableError(`Google Play search: ${err instanceof Error ? err.message : String(err)}`);
  }
}

export async function fetchAndroidApp(appId: string, country: string): Promise<NicheApp | null> {
  try {
    return parseAndroidApp((await gplayCall((requestOptions) => gplay.app({ appId, country, lang: 'en', requestOptions } as never))) as unknown as Record<string, unknown>);
  } catch (err) {
    if (err instanceof Error && /404|not found/i.test(err.message)) return null;
    throw new RetryableError(`Google Play app: ${err instanceof Error ? err.message : String(err)}`);
  }
}
