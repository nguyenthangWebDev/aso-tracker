// Free public rank checker API (App Store only). The ONE place the web app runs a
// live store search — guarded by Turnstile, per-IP + global rate limits and a 24h cache.
import { getCloudflareContext } from '@opennextjs/cloudflare';
import {
  RANK_CHECK_CACHE_SECONDS,
  parseRankCheckSearch,
  rankCheckCacheKey,
  rankCheckSearchUrls,
  rankOf,
  validateRankCheck,
  type RankCheckError,
  type RankCheckItem,
  type RankCheckResponse,
} from '@/lib/rank-check';

export const dynamic = 'force-dynamic';

interface RateLimiter {
  limit(opts: { key: string }): Promise<{ success: boolean }>;
}
interface CacheLike {
  match(key: string): Promise<Response | undefined>;
  put(key: string, res: Response): Promise<void>;
}
interface Cached {
  checkedAt: string;
  items: RankCheckItem[];
}

function fail(error: RankCheckError, status: number, upstream?: number | string) {
  return Response.json({ ok: false, error, ...(upstream !== undefined ? { upstream } : {}) }, { status, headers: { 'Cache-Control': 'no-store' } });
}

function bindings(): { perIp?: RateLimiter; global?: RateLimiter; waitUntil?: (p: Promise<unknown>) => void } {
  try {
    const { env, ctx } = getCloudflareContext();
    const e = env as unknown as Record<string, unknown>;
    return {
      perIp: e.RANK_CHECK_IP_LIMITER as RateLimiter | undefined,
      global: e.RANK_CHECK_STORE_LIMITER as RateLimiter | undefined,
      waitUntil: (p) => ctx.waitUntil(p),
    };
  } catch {
    return {}; // plain `next dev` without bindings
  }
}

function edgeCache(): CacheLike | null {
  const c = (globalThis as { caches?: { default?: CacheLike } }).caches;
  return c?.default ?? null;
}

async function verifyTurnstile(token: string, ip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not configured yet: rate limits + cache still apply
  if (!token || token.length > 4096) return false;
  try {
    const body = new FormData();
    body.append('secret', secret);
    body.append('response', token);
    if (ip) body.append('remoteip', ip);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(8000),
    });
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false;
  }
}

/** Try each iTunes front door in turn (see rankCheckSearchUrls); returns the first non-throttled answer. */
async function searchWithFallback(urls: string[]): Promise<{ res: Response; via: number }> {
  let last: Response | null = null;
  for (const [i, url] of urls.entries()) {
    let res: Response;
    try {
      res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(6000) });
    } catch (e) {
      console.warn(`rank-check: iTunes ${e instanceof Error ? e.name : 'error'} via #${i}`);
      continue;
    }
    if (!(res.status === 429 || res.status === 403 || res.status >= 500)) return { res, via: i };
    console.warn(`rank-check: iTunes HTTP ${res.status} via #${i}`);
    last = res;
  }
  if (!last) throw new Error('all iTunes endpoints failed');
  return { res: last, via: -1 };
}

export async function POST(req: Request) {
  let raw: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > 10_000) return fail('keyword', 413);
    raw = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return fail('keyword', 400);
  }
  const v = validateRankCheck(raw);
  if (!v.ok) return fail(v.error, 400);
  const { term, country, appId } = v.input;

  const ip = req.headers.get('cf-connecting-ip');
  const b = bindings();
  if (b.perIp && !(await b.perIp.limit({ key: ip ?? 'unknown' })).success) return fail('rate_limited', 429);
  if (!(await verifyTurnstile(typeof raw.token === 'string' ? raw.token : '', ip))) return fail('captcha', 403);

  const cache = edgeCache();
  const key = rankCheckCacheKey(term, country);
  let data: Cached | null = null;
  let cached = false;
  let source: number | null = null;
  const hit = await cache?.match(key).catch(() => undefined);
  if (hit) {
    try {
      data = (await hit.json()) as Cached;
      cached = true;
    } catch {
      data = null;
    }
  }

  if (!data) {
    // iTunes allows ~20 requests/min per IP: cap live searches across all visitors.
    if (b.global && !(await b.global.limit({ key: 'itunes' })).success) return fail('busy', 503);
    try {
      const { res, via } = await searchWithFallback(rankCheckSearchUrls(term, country));
      source = via;
      if (!res.ok) {
        console.warn(`rank-check: iTunes HTTP ${res.status}`);
        return fail('store', 502, res.status);
      }
      data = { checkedAt: new Date().toISOString(), items: parseRankCheckSearch(JSON.parse(await res.text())) };
    } catch (e) {
      const reason = e instanceof Error ? e.name : 'error';
      console.warn(`rank-check: iTunes ${reason}`);
      return fail('store', 502, reason);
    }
    // Empty answers are often transient (store hiccup): don't pin them for a day.
    if (cache && data.items.length > 0) {
      const put = cache
        .put(key, new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${RANK_CHECK_CACHE_SECONDS}` } }))
        .catch(() => {});
      if (b.waitUntil) b.waitUntil(put);
      else await put;
    }
  }

  const body: RankCheckResponse = {
    ok: true,
    term,
    country,
    checkedAt: data.checkedAt,
    cached,
    items: data.items,
    app: appId ? { id: appId, rank: rankOf(data.items, appId) } : null,
  };
  return Response.json({ ...body, ...(source !== null ? { source } : {}) }, { headers: { 'Cache-Control': 'no-store' } });
}
