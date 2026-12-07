import 'server-only';
// Light metadata lookups done by the web app when a user adds an app.
// Rank checks are NEVER done here — only the worker queries store search.

export interface LookupResult {
  status: 'found' | 'not_found' | 'unavailable';
  name?: string;
  iconUrl?: string | null;
  developer?: string | null;
}

export async function lookupIosApp(id: string, country: string): Promise<LookupResult> {
  try {
    const res = await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}&country=${country}`, {
      signal: AbortSignal.timeout(8000),
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return { status: 'unavailable' };
    const json = JSON.parse(await res.text()) as { results?: Array<Record<string, unknown>> };
    const r = json.results?.[0];
    if (!r || typeof r.trackName !== 'string') return { status: 'not_found' };
    const s = (v: unknown) => (typeof v === 'string' && v ? v : null);
    return {
      status: 'found',
      name: r.trackName,
      iconUrl: s(r.artworkUrl512) ?? s(r.artworkUrl100),
      developer: s(r.artistName),
    };
  } catch {
    return { status: 'unavailable' };
  }
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

/** Best effort: validate the package exists and read og:title / og:image. */
export async function lookupAndroidApp(appId: string, country: string): Promise<LookupResult> {
  try {
    const res = await fetch(
      `https://play.google.com/store/apps/details?id=${encodeURIComponent(appId)}&hl=en&gl=${country.toUpperCase()}`,
      { signal: AbortSignal.timeout(8000), headers: { 'Accept-Language': 'en' } },
    );
    if (res.status === 404) return { status: 'not_found' };
    if (!res.ok) return { status: 'unavailable' };
    const html = await res.text();
    const meta = (prop: string) =>
      new RegExp(`<meta[^>]+property="${prop}"[^>]+content="([^"]*)"`, 'i').exec(html)?.[1] ?? null;
    const title = meta('og:title');
    if (!title) return { status: 'unavailable' };
    return {
      status: 'found',
      name: decodeEntities(title).replace(/\s*-\s*Apps on Google Play\s*$/i, '').trim(),
      iconUrl: meta('og:image'),
      developer: null, // filled by the worker
    };
  } catch {
    return { status: 'unavailable' };
  }
}

export async function lookupApp(platform: 'ios' | 'android', storeId: string, country: string): Promise<LookupResult> {
  if (platform === 'ios') {
    let r = await lookupIosApp(storeId, country);
    if (r.status === 'not_found' && country !== 'us') r = await lookupIosApp(storeId, 'us');
    return r;
  }
  return lookupAndroidApp(storeId, country);
}
