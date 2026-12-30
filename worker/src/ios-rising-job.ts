// Daily App Store "rising apps" job (GitHub Actions), after the top charts.
// iTunes lookup takes many ids per request, so the details of ~all chart apps cost a few dozen requests.
// Then 1–2 star review topics (customer-reviews RSS, fixed keyword rules) for the fastest-growing young apps.

import './env';
import { deepClean, fetchAllPages, IOS_RISING_MIN_RATINGS, PLAY_RETENTION_DAYS, addDays, installsPerDay, isRising, summarizePain, utcToday, type IosAppRow } from '@aso/shared';
import { createAdminClient } from './supabase';
import { ideaAppIds } from './idea-apps';
import { RateLimiter, RetryableError, fetchWithTimeout, isRetryableStatus, withRetry } from './rate-limit';
import { lowStarTexts, toIosRow } from './ios-apps';

const log = (...a: unknown[]) => console.log(new Date().toISOString(), ...a);
const UA = 'Mozilla/5.0 (compatible; ASOTrackerBot/1.0)';
const LOOKUP_BATCH = 150;
const PAIN_APPS = Number(process.env.RISING_PAIN_APPS ?? 50);
const REVIEW_PAGES = Number(process.env.IOS_REVIEW_PAGES ?? 5);

async function getJson(url: string): Promise<unknown> {
  const res = await fetchWithTimeout(url, 20_000, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
  if (!res.ok) {
    if (isRetryableStatus(res.status)) throw new RetryableError(`iTunes HTTP ${res.status}`, res.status);
    throw new Error(`iTunes HTTP ${res.status}`);
  }
  try {
    return JSON.parse(await res.text());
  } catch {
    throw new RetryableError('iTunes: invalid JSON');
  }
}

async function main() {
  const started = Date.now();
  const deadline = started + Number(process.env.MAX_RUNTIME_MINUTES ?? 40) * 60_000;
  const today = utcToday();
  const db = createAdminClient();
  const limiter = new RateLimiter(Number(process.env.IOS_INTERVAL_MS ?? 3500));
  const stats = { fetched: 0, missing: 0, errors: 0, pain: 0 };

  const { data: charts, error: cErr } = await db.from('top_charts').select('items, country, checked_on').eq('platform', 'ios').gte('checked_on', addDays(today, -1));
  if (cErr) throw new Error(`DB read top_charts: ${cErr.message}`);
  // Use the newest charts we have (today's may not be fetched yet when this runs early).
  const latestDay = (charts ?? []).reduce((m, c) => (c.checked_on > m ? c.checked_on : m), '');
  // For each app, the storefront where it ranks best (an app may be missing from the US store).
  const best = new Map<string, { rank: number; country: string }>();
  for (const c of (charts ?? []).filter((c) => c.checked_on === latestDay)) {
    (c.items as { id: string }[]).forEach((it, i) => {
      const cur = best.get(it?.id);
      if (typeof it?.id === 'string' && /^\d{3,15}$/.test(it.id) && (!cur || i < cur.rank)) best.set(it.id, { rank: i, country: c.country });
    });
  }
  // Competitors shown on the /ideas pages (US storefront): they get an app page too.
  for (const id of await ideaAppIds(db, 'ios')) if (/^\d{3,15}$/.test(id) && !best.has(id)) best.set(id, { rank: -1, country: 'us' });
  const known = await fetchAllPages<{ app_id: string; released: string | null; last_checked: string; dv: string | null }>((from, to) =>
    db.from('ios_apps').select('app_id, released, last_checked, dv:details->>v').order('app_id').range(from, to),
  ).catch((e: Error) => {
    throw new Error(`DB read ios_apps: ${e.message}`);
  });
  const knownMap = new Map(known.map((k) => [k.app_id, k]));
  const recentCut = addDays(today, -120);
  const todo = [...best.entries()].filter(([id]) => {
    const k = knownMap.get(id);
    return !k || (k.last_checked < today && k.released !== null && k.released >= recentCut) || (k.dv === null && k.last_checked < today) /* any age: chart apps get an app page (lookup is 150 ids/request) */;
  });
  const byCountry = new Map<string, string[]>();
  for (const [id, { country }] of todo) byCountry.set(country, [...(byCountry.get(country) ?? []), id]);
  log(`ios rising ${today}: charts=${best.size} apps, to fetch=${todo.length}`);

  for (const [country, ids] of byCountry) {
    for (let i = 0; i < ids.length; i += LOOKUP_BATCH) {
      if (Date.now() > deadline) break;
      const chunk = ids.slice(i, i + LOOKUP_BATCH);
      try {
        const json = (await withRetry(() => limiter.schedule(() => getJson(`https://itunes.apple.com/lookup?id=${chunk.join(',')}&country=${country}`)), {
          onRetry: (e, n, d) => log(`retry ${n} lookup ${country} in ${d / 1000}s:`, e instanceof Error ? e.message : e),
        })) as { results?: unknown[] };
        const rows = (json.results ?? []).map((r) => toIosRow(r, today)).filter((r): r is NonNullable<typeof r> => r !== null);
        if (rows.length > 0) {
          const { error } = await db.from('ios_apps').upsert(deepClean(rows as IosAppRow[]), { onConflict: 'app_id' });
          if (error) throw new Error(`DB upsert ios_apps: ${error.message}`);
        }
        stats.fetched += rows.length;
        stats.missing += chunk.length - rows.length;
      } catch (err) {
        if (err instanceof Error && err.message.startsWith('DB ')) throw err;
        stats.errors++;
        log(`lookup FAILED ${country}:`, err instanceof Error ? err.message : err);
      }
    }
  }

  // ---- review topics for the fastest-growing young apps
  const young = await fetchAllPages((from, to) => db.from('ios_apps').select('app_id,released,ratings,pain_checked_on').gte('released', addDays(today, -365)).order('app_id').range(from, to)).catch((e: Error) => {
    throw new Error(`DB read young ios apps: ${e.message}`);
  });
  const ranked = young
    .map((a) => ({ a: { ...a, max_installs: a.ratings }, rate: installsPerDay(a.ratings, a.released, today) ?? 0 }))
    .filter((x) => isRising(x.a, today, IOS_RISING_MIN_RATINGS))
    .sort((x, y) => y.rate - x.rate)
    .slice(0, PAIN_APPS)
    .map((x) => x.a)
    .filter((a) => a.pain_checked_on === null || a.pain_checked_on < addDays(today, -6));
  log(`review topics for ${ranked.length} apps`);
  const reviewLimiter = new RateLimiter(Number(process.env.IOS_REVIEW_INTERVAL_MS ?? 2000));
  for (const app of ranked) {
    if (Date.now() > deadline) break;
    try {
      const texts: string[] = [];
      let total = 0;
      for (let page = 1; page <= REVIEW_PAGES; page++) {
        const json = await withRetry(() => reviewLimiter.schedule(() => getJson(`https://itunes.apple.com/us/rss/customerreviews/page=${page}/id=${app.app_id}/sortby=mostrecent/json`)));
        const entries = (json as { feed?: { entry?: unknown[] } })?.feed?.entry;
        if (!Array.isArray(entries) || entries.length === 0) break;
        total += entries.length;
        texts.push(...lowStarTexts(json));
      }
      if (total === 0) continue;
      const { error } = await db.from('ios_apps').update({ pain: summarizePain(texts), pain_checked_on: today }).eq('app_id', app.app_id);
      if (error) throw new Error(`DB update pain: ${error.message}`);
      stats.pain++;
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('DB ')) throw err;
      stats.errors++;
      log(`reviews FAILED ${app.app_id}:`, err instanceof Error ? err.message : err);
    }
  }

  const { error: dErr } = await db.from('ios_apps').delete().lt('last_checked', addDays(today, -PLAY_RETENTION_DAYS)).or(`released.is.null,released.lt.${addDays(today, -365)}`);
  if (dErr) throw new Error(`DB prune ios_apps: ${dErr.message}`);
  log(`done in ${((Date.now() - started) / 60_000).toFixed(1)} min — ${JSON.stringify(stats)} requests=${limiter.requests + reviewLimiter.requests}`);
}

main().catch((err) => {
  console.error(new Date().toISOString(), 'JOB FAILED:', err);
  process.exit(1);
});
