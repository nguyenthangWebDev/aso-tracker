// Daily Google Play "rising apps" job (GitHub Actions), runs after the top charts.
// 1) details (installs, release date…) for Android apps seen in today's charts
// 2) 1–2 star review topics for the fastest-growing young apps (fixed keyword rules)

import './env';
import gplay from 'google-play-scraper';
import {
  PLAY_RETENTION_DAYS,
  fetchAllPages,
  addDays,
  installsPerDay,
  isRising,
  parseReleased,
  playDetails,
  summarizePain,
  utcToday,
  type PlayAppRow,
  deepClean,
} from '@aso/shared';
import { createAdminClient } from './supabase';
import { ideaAppIds } from './idea-apps';
import { RateLimiter, withRetry } from './rate-limit';
import { gplayCall, isNotFound } from './android';

const log = (...a: unknown[]) => console.log(new Date().toISOString(), ...a);

const MAX_NEW = Number(process.env.RISING_MAX_NEW ?? 2500);
const MAX_REFRESH = Number(process.env.RISING_MAX_REFRESH ?? 600);
const PAIN_APPS = Number(process.env.RISING_PAIN_APPS ?? 60);
/** Older chart apps (released > 1 year ago) without details: filled in gradually, best rank first, for their app pages. */
const MAX_OLD = Number(process.env.RISING_MAX_OLD ?? 300);
const REVIEWS_PER_STAR = 100;

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const str = (v: unknown) => (typeof v === 'string' && v ? v : null);

/** Map google-play-scraper's app() result to a row. Pure, tolerant of missing fields. */
export function toPlayRow(raw: Record<string, unknown>, today: string): Omit<PlayAppRow, 'first_seen' | 'pain' | 'pain_checked_on'> | null {
  const appId = str(raw.appId);
  if (!appId) return null;
  const icon = str(raw.icon);
  const score = typeof raw.score === 'number' && raw.score >= 0 && raw.score <= 5 ? Math.round(raw.score * 100) / 100 : null;
  return {
    app_id: appId,
    name: str(raw.title)?.slice(0, 200) ?? null,
    developer: str(raw.developer)?.slice(0, 200) ?? null,
    icon: icon && icon.startsWith('https://') ? icon : null,
    genre: str(raw.genreId),
    released: parseReleased(raw.released),
    min_installs: num(raw.minInstalls),
    max_installs: Math.max(num(raw.maxInstalls), num(raw.minInstalls)),
    score,
    ratings: Number.isFinite(raw.ratings) ? (raw.ratings as number) : null,
    free: raw.free !== false,
    last_checked: today,
    details: playDetails(raw),
  };
}

async function main() {
  const started = Date.now();
  const deadline = started + Number(process.env.MAX_RUNTIME_MINUTES ?? 60) * 60_000;
  const today = utcToday();
  const db = createAdminClient();
  const limiter = new RateLimiter(Number(process.env.PLAY_INTERVAL_MS ?? 600));
  const stats = { fetched: 0, notFound: 0, errors: 0, pain: 0 };

  // ---- 1. which apps to fetch
  const { data: charts, error: cErr } = await db.from('top_charts').select('items, country, category, checked_on').eq('platform', 'android').gte('checked_on', addDays(today, -1));
  if (cErr) throw new Error(`DB read top_charts: ${cErr.message}`);
  // Use the newest charts we have (today's may not be fetched yet when this runs early).
  const latestDay = (charts ?? []).reduce((m, c) => (c.checked_on > m ? c.checked_on : m), '');
  // Best rank first, so a capped run still covers the most visible apps.
  const best = new Map<string, number>();
  for (const c of (charts ?? []).filter((c) => c.checked_on === latestDay)) {
    (c.items as { id: string }[]).forEach((it, i) => {
      if (typeof it?.id === 'string' && (best.get(it.id) ?? Infinity) > i) best.set(it.id, i);
    });
  }
  // Competitors shown on the /ideas pages come first (rank -1), so their links lead to an app page.
  for (const id of await ideaAppIds(db, 'android')) best.set(id, -1);
  const known = await fetchAllPages<{ app_id: string; released: string | null; last_checked: string; dv: string | null }>((from, to) =>
    db.from('play_apps').select('app_id, released, last_checked, dv:details->>v').order('app_id').range(from, to),
  ).catch((e: Error) => {
    throw new Error(`DB read play_apps: ${e.message}`);
  });
  const knownMap = new Map(known.map((k) => [k.app_id, k]));

  const fresh = [...best.entries()].filter(([id]) => !knownMap.has(id)).sort((a, b) => a[1] - b[1]).map(([id]) => id).slice(0, MAX_NEW);
  const recentCut = addDays(today, -120);
  const refresh = known
    .filter((k) => k.released !== null && (k.dv === null ? k.released >= addDays(today, -365) : k.released >= recentCut) && k.last_checked < today)
    .sort((a, b) => a.last_checked.localeCompare(b.last_checked))
    .map((k) => k.app_id)
    .slice(0, MAX_REFRESH);
  const yearAgo = addDays(today, -365);
  const old = known
    .filter((k) => k.dv === null && k.released !== null && k.released < yearAgo && best.has(k.app_id) && k.last_checked < today)
    .sort((a, b) => (best.get(a.app_id) ?? 0) - (best.get(b.app_id) ?? 0))
    .map((k) => k.app_id)
    .slice(0, MAX_OLD);
  const queue = [...new Set([...refresh, ...fresh, ...old])];
  log(`rising ${today}: charts=${best.size} apps, new=${fresh.length}, refresh=${refresh.length}, old=${old.length}`);

  // ---- 2. fetch details, upsert in batches
  let batch: PlayAppRow[] = [];
  const flush = async () => {
    if (batch.length === 0) return;
    const { error } = await db.from('play_apps').upsert(deepClean(batch), { onConflict: 'app_id', ignoreDuplicates: false });
    if (error) throw new Error(`DB upsert play_apps: ${error.message}`);
    batch = [];
  };
  let consecutiveErrors = 0;
  for (const appId of queue) {
    if (Date.now() > deadline) {
      log('runtime budget reached');
      break;
    }
    if (consecutiveErrors >= 15) {
      log('too many consecutive errors, stopping');
      break;
    }
    try {
      const raw = (await withRetry(() => limiter.schedule(() => gplayCall((requestOptions) => gplay.app({ appId, country: 'us', lang: 'en', requestOptions } as never))), {
        onRetry: (e, n, d) => log(`retry ${n} ${appId} in ${d / 1000}s:`, e instanceof Error ? e.message : e),
      })) as unknown as Record<string, unknown>;
      const row = toPlayRow({ ...raw, appId }, today);
      if (row) {
        // first_seen / pain are kept by omitting them: upsert only updates the given columns
        batch.push(row as PlayAppRow);
        stats.fetched++;
      }
      consecutiveErrors = 0;
    } catch (err) {
      if (isNotFound(err)) stats.notFound++;
      else {
        stats.errors++;
        consecutiveErrors++;
        log(`FAILED ${appId}:`, err instanceof Error ? err.message : err);
      }
    }
    if (batch.length >= 100) await flush();
  }
  await flush();

  // ---- 3. review topics for the fastest-growing young apps
  const young = await fetchAllPages((from, to) => db.from('play_apps').select('app_id,released,max_installs,pain_checked_on').gte('released', addDays(today, -365)).order('app_id').range(from, to)).catch((e: Error) => {
    throw new Error(`DB read young apps: ${e.message}`);
  });
  const ranked = young
    .filter((a) => isRising(a, today))
    .map((a) => ({ a, rate: installsPerDay(a.max_installs, a.released, today) ?? 0 }))
    .sort((x, y) => y.rate - x.rate)
    .slice(0, PAIN_APPS)
    .map((x) => x.a)
    .filter((a) => a.pain_checked_on === null || a.pain_checked_on < addDays(today, -6));
  log(`review topics for ${ranked.length} apps`);
  for (const app of ranked) {
    if (Date.now() > deadline) break;
    try {
      const texts: string[] = [];
      for (const stars of [1, 2]) {
        const res = (await withRetry(() => limiter.schedule(() => gplayCall((requestOptions) => gplay.reviews({ appId: app.app_id, lang: 'en', country: 'us', sort: (gplay.sort as unknown as { NEWEST: number }).NEWEST, num: REVIEWS_PER_STAR, stars, requestOptions } as never))))) as unknown as {
          data?: { text?: unknown }[];
        };
        for (const r of res?.data ?? []) if (typeof r?.text === 'string') texts.push(r.text);
      }
      const pain = summarizePain(texts);
      const { error } = await db.from('play_apps').update({ pain, pain_checked_on: today }).eq('app_id', app.app_id);
      if (error) throw new Error(`DB update pain: ${error.message}`);
      stats.pain++;
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('DB ')) throw err;
      stats.errors++;
      log(`reviews FAILED ${app.app_id}:`, err instanceof Error ? err.message : err);
    }
  }

  // ---- 4. prune old, never-young apps (keep the table small)
  const { error: dErr } = await db
    .from('play_apps')
    .delete()
    .lt('last_checked', addDays(today, -PLAY_RETENTION_DAYS))
    .or(`released.is.null,released.lt.${addDays(today, -365)}`);
  if (dErr) throw new Error(`DB prune play_apps: ${dErr.message}`);

  log(`done in ${((Date.now() - started) / 60_000).toFixed(1)} min — ${JSON.stringify(stats)} requests=${limiter.requests}`);
}

if (process.argv[1]?.endsWith('rising-job.ts')) {
  main().catch((err) => {
    console.error(new Date().toISOString(), 'JOB FAILED:', err);
    process.exit(1);
  });
}
