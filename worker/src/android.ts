// Google Play data via google-play-scraper (scraping; no official API).

import gplay from 'google-play-scraper';
import { RetryableError, withTimeout } from './rate-limit';

/** got (inside google-play-scraper) has no default timeout and retries GETs itself. */
export const GPLAY_REQUEST_OPTIONS = { retry: { limit: 0 }, timeout: { request: 25_000 } } as const;
export const GPLAY_TIMEOUT_MS = 40_000;

/** Every google-play-scraper call goes through here: hard timeout, no hidden retries. */
export function gplayCall<T>(fn: (requestOptions: typeof GPLAY_REQUEST_OPTIONS) => Promise<T>, label = 'Google Play'): Promise<T> {
  return withTimeout(fn(GPLAY_REQUEST_OPTIONS), GPLAY_TIMEOUT_MS, label);
}
import type { AppMetadata } from './types';

export const ANDROID_SEARCH_LIMIT = 250;

function statusOf(err: unknown): number | undefined {
  if (typeof err !== 'object' || err === null) return undefined;
  const e = err as { status?: unknown; statusCode?: unknown; response?: { statusCode?: unknown } };
  const s = e.status ?? e.statusCode ?? e.response?.statusCode;
  return typeof s === 'number' ? s : undefined;
}

/** Map scraper errors: 404 = not found (no retry), everything else is retryable. */
function wrap(err: unknown): Error {
  const status = statusOf(err);
  const message = `Google Play: ${err instanceof Error ? err.message : String(err)}`;
  if (status === 404) return new Error(message);
  return new RetryableError(message, status);
}

export function isNotFound(err: unknown): boolean {
  return statusOf(err) === 404 || (err instanceof Error && /\b404\b|not found/i.test(err.message));
}

/** Ordered list of package names. Pure helper for tests. */
export function parseAndroidSearch(results: unknown): string[] {
  if (!Array.isArray(results)) throw new Error('Google Play: search result is not an array');
  const ids: string[] = [];
  for (const r of results) {
    const id = (r as { appId?: unknown } | null)?.appId;
    if (typeof id === 'string' && id) ids.push(id);
  }
  return ids;
}

export async function searchAndroid(term: string, country: string): Promise<string[]> {
  try {
    const results: unknown = await gplayCall((requestOptions) => gplay.search({ term, num: ANDROID_SEARCH_LIMIT, country, lang: 'en', requestOptions } as never));
    return parseAndroidSearch(results);
  } catch (err) {
    throw wrap(err);
  }
}

export async function lookupAndroid(appId: string, country: string): Promise<AppMetadata | null> {
  try {
    const app = (await gplayCall((requestOptions) => gplay.app({ appId, country, lang: 'en', requestOptions } as never))) as unknown as Record<string, unknown>;
    if (typeof app.title !== 'string') return null;
    return {
      name: app.title,
      iconUrl: typeof app.icon === 'string' ? app.icon : null,
      developer: typeof app.developer === 'string' ? app.developer : null,
    };
  } catch (err) {
    if (isNotFound(err)) return null;
    throw wrap(err);
  }
}
