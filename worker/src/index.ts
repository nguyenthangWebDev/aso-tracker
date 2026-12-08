// Daily rank-check job (GitHub Actions, 01:00 UTC).
//   1. Fill metadata for apps with no name
//   2. Load keywords + apps, apply plan limits
//   3. Group by (platform, term, country) → one store request per group
//   4. Compute ranks, upsert into `rankings`
//   5. Send one alert email per user
// Store errors are logged and skipped; DB errors fail the job.

import './env';
import { addDays, chunk, fetchAllPages, utcToday, type PlatformValue } from '@aso/shared';
import { createAdminClient, type AdminClient } from './supabase';
import { RateLimiter, sleep, withRetry } from './rate-limit';
import { lookupIos, searchIos } from './ios';
import { lookupAndroid, searchAndroid } from './android';
import {
  applyPlanLimits,
  buildGroups,
  computeRankings,
  pairKey,
  type AppLite,
  type Group,
  type KeywordLite,
  type ProfileLite,
  type RankingInsert,
} from './tracking';
import { buildAlertEmail, detectChange, latestByPair, sendEmail, type AlertItem } from './alerts';
import type { AppMetadata } from './types';

const IOS_INTERVAL_MS = Number(process.env.IOS_INTERVAL_MS ?? 3500);
const ANDROID_INTERVAL_MS = Number(process.env.ANDROID_INTERVAL_MS ?? 2000);
const MAX_RUNTIME_MS = Number(process.env.MAX_RUNTIME_MINUTES ?? 330) * 60_000;
const FORCE = process.env.FORCE === '1';
const MAX_CONSECUTIVE_FAILURES = 10;

/** Cheap stable hash, used to rotate the group order per day. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

interface PlatformClient {
  search(term: string, country: string): Promise<string[]>;
  lookup(storeId: string, country: string): Promise<AppMetadata | null>;
}

const CLIENTS: Record<PlatformValue, PlatformClient> = {
  ios: { search: searchIos, lookup: lookupIos },
  android: { search: searchAndroid, lookup: lookupAndroid },
};

const stats = {
  groups: 0,
  groupsSkippedDoneToday: 0,
  groupsSkippedTimeout: 0,
  groupsEmpty: 0,
  queuesAborted: 0,
  storeErrors: 0,
  rowsWritten: 0,
  metadataFilled: 0,
  emailsSent: 0,
  emailErrors: 0,
};

const log = (...args: unknown[]) => console.log(new Date().toISOString(), ...args);

/** Serialized, batched upsert into rankings. DB errors throw. */
class RankingWriter {
  private buffer: RankingInsert[] = [];
  private chain: Promise<void> = Promise.resolve();

  constructor(
    private readonly db: AdminClient,
    private readonly batchSize = 500,
  ) {}

  add(rows: RankingInsert[]): Promise<void> {
    this.buffer.push(...rows);
    return this.buffer.length >= this.batchSize ? this.flush() : Promise.resolve();
  }

  flush(): Promise<void> {
    const rows = this.buffer;
    this.buffer = [];
    if (rows.length === 0) return this.chain;
    this.chain = this.chain.then(async () => {
      const { error } = await this.db
        .from('rankings')
        .upsert(rows, { onConflict: 'keyword_id,app_id,checked_on' });
      if (error) throw new Error(`DB upsert rankings: ${error.message}`);
      stats.rowsWritten += rows.length;
    });
    return this.chain;
  }
}

async function loadData(db: AdminClient) {
  const [profiles, apps, keywords] = await Promise.all([
    fetchAllPages<ProfileLite>((from, to) =>
      db.from('profiles').select('id, email, plan, alerts_enabled').order('id').range(from, to),
    ),
    fetchAllPages<AppLite>((from, to) =>
      db
        .from('apps')
        .select('id, user_id, platform, store_id, country, name, developer, parent_app_id, created_at')
        .order('id')
        .range(from, to),
    ),
    fetchAllPages<KeywordLite>((from, to) =>
      db.from('keywords').select('id, user_id, app_id, term, country, created_at').order('id').range(from, to),
    ),
  ]);
  return { profiles, apps, keywords };
}

/** (keyword, app) pairs that already have a row for `day` (re-run safety). */
async function loadDoneToday(db: AdminClient, day: string): Promise<Set<string>> {
  const rows = await fetchAllPages<{ keyword_id: string; app_id: string }>((from, to) =>
    db.from('rankings').select('keyword_id, app_id').eq('checked_on', day).order('id').range(from, to),
  );
  return new Set(rows.map((r) => pairKey(r.keyword_id, r.app_id)));
}

async function fillMetadata(
  db: AdminClient,
  platform: PlatformValue,
  apps: AppLite[],
  limiter: RateLimiter,
  deadline: number,
): Promise<void> {
  const client = CLIENTS[platform];
  for (const app of apps) {
    if (Date.now() > deadline) return;
    try {
      let meta = await withRetry(() => limiter.schedule(() => client.lookup(app.store_id, app.country)));
      if (!meta && app.country !== 'us') {
        meta = await withRetry(() => limiter.schedule(() => client.lookup(app.store_id, 'us')));
      }
      if (!meta) {
        log(`[${platform}] metadata not found for ${app.store_id}`);
        continue;
      }
      const { error } = await db
        .from('apps')
        .update({ name: meta.name, icon_url: meta.iconUrl, developer: meta.developer })
        .eq('id', app.id);
      if (error) throw new Error(`DB update apps: ${error.message}`);
      app.name = meta.name;
      app.developer = meta.developer;
      stats.metadataFilled++;
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('DB ')) throw err;
      stats.storeErrors++;
      log(`[${platform}] metadata error for ${app.store_id}:`, err instanceof Error ? err.message : err);
    }
  }
}

async function runQueue(
  db: AdminClient,
  platform: PlatformValue,
  groups: Group[],
  appsMissingMeta: AppLite[],
  limiter: RateLimiter,
  writer: RankingWriter,
  today: string,
  deadline: number,
  fetched: Map<string, RankingInsert[]>,
): Promise<void> {
  await fillMetadata(db, platform, appsMissingMeta, limiter, deadline);
  const client = CLIENTS[platform];
  const search = (g: Group) =>
    withRetry(() => limiter.schedule(() => client.search(g.term, g.country)), {
      onRetry: (err, attempt, delay) =>
        log(`[${platform}] retry ${attempt} "${g.term}" (${g.country}) in ${Math.round(delay / 1000)}s:`, err instanceof Error ? err.message : err),
    });
  let i = 0;
  let consecutiveFailures = 0;
  for (const g of groups) {
    if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
      // The store is blocking us: stop instead of burning the whole budget on retries.
      stats.queuesAborted++;
      stats.groupsSkippedTimeout += groups.length - i;
      log(`[${platform}] ${consecutiveFailures} failures in a row — aborting queue, ${groups.length - i} groups left`);
      return;
    }
    i++;
    if (Date.now() > deadline) {
      stats.groupsSkippedTimeout += groups.length - i + 1;
      log(`[${platform}] runtime budget reached, ${groups.length - i + 1} groups left for next run`);
      return;
    }
    try {
      let ids = await search(g);
      if (ids.length === 0) {
        // An empty list is usually a soft block, not "nobody ranks": try once
        // more, and if still empty write nothing (no false "dropped out" alerts).
        ids = await search(g);
        if (ids.length === 0) {
          stats.groupsEmpty++;
          consecutiveFailures++;
          log(`[${platform}] empty results for "${g.term}" (${g.country}) — skipped`);
          continue;
        }
      }
      consecutiveFailures = 0;
      const rows = computeRankings(ids, g.targets, today);
      fetched.set(g.key, rows);
      await writer.add(rows);
      stats.groups++;
      if (i % 50 === 0) log(`[${platform}] ${i}/${groups.length} groups`);
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('DB ')) throw err;
      stats.storeErrors++;
      consecutiveFailures++;
      log(`[${platform}] FAILED "${g.term}" (${g.country}):`, err instanceof Error ? err.message : err);
    }
  }
}

async function sendAlerts(
  db: AdminClient,
  today: string,
  rows: RankingInsert[],
  alreadyDone: Set<string>,
  apps: Map<string, AppLite>,
  keywords: Map<string, KeywordLite>,
  profiles: Map<string, ProfileLite>,
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ALERT_FROM_EMAIL;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  if (!apiKey || !from) {
    log('alerts: RESEND_API_KEY or ALERT_FROM_EMAIL missing — skipping emails');
    return;
  }

  // Only main apps, only pairs that were NOT already checked earlier today
  // (so re-running the job does not send the same email twice).
  const candidates = rows.filter((r) => {
    const app = apps.get(r.app_id);
    return app && app.parent_app_id === null && !alreadyDone.has(pairKey(r.keyword_id, r.app_id));
  });
  if (candidates.length === 0) return;

  const prevRows: Array<{ keyword_id: string; app_id: string; rank: number | null; checked_on: string }> = [];
  const since = addDays(today, -30);
  for (const ids of chunk([...new Set(candidates.map((r) => r.keyword_id))], 150)) {
    const part = await fetchAllPages((from, to) =>
      db
        .from('rankings')
        .select('keyword_id, app_id, rank, checked_on')
        .in('keyword_id', ids)
        .lt('checked_on', today)
        .gte('checked_on', since)
        .order('id')
        .range(from, to),
    );
    prevRows.push(...part);
  }
  const prev = latestByPair(prevRows);

  const perUser = new Map<string, AlertItem[]>();
  for (const r of candidates) {
    const p = prev.get(pairKey(r.keyword_id, r.app_id));
    if (!p) continue; // first measurement: nothing to compare
    const change = detectChange(p.rank, r.rank);
    if (!change) continue;
    const app = apps.get(r.app_id)!;
    const kw = keywords.get(r.keyword_id);
    if (!kw) continue;
    const list = perUser.get(app.user_id) ?? [];
    list.push({
      appId: app.id,
      appName: app.name ?? app.store_id,
      platform: app.platform,
      term: kw.term,
      country: kw.country,
      change,
    });
    perUser.set(app.user_id, list);
  }

  for (const [userId, items] of perUser) {
    const profile = profiles.get(userId);
    if (!profile || !profile.alerts_enabled || !profile.email) continue;
    try {
      await withRetry(() => sendEmail(apiKey, from, profile.email!, buildAlertEmail(items, siteUrl, today)), {
        delaysMs: [2_000, 10_000],
        isRetryable: (e) => e instanceof Error && /\b429\b|\b5\d\d\b/.test(e.message),
      });
      stats.emailsSent++;
      await sleep(600); // Resend free tier: 2 requests/second
    } catch (err) {
      stats.emailErrors++;
      log(`alerts: email to user ${userId} failed:`, err instanceof Error ? err.message : err);
    }
  }
}

async function main(): Promise<void> {
  const started = Date.now();
  const deadline = started + MAX_RUNTIME_MS;
  const today = utcToday();
  const db = createAdminClient();

  log(`rank check for ${today} (UTC) starting`);
  const data = await loadData(db);
  const set = applyPlanLimits(data.profiles, data.apps, data.keywords);
  const groups = buildGroups(set);
  const doneToday = await loadDoneToday(db, today);

  // Order changes every day so a run cut off by the deadline does not starve
  // the same keywords forever.
  const todo = (FORCE ? groups : groups.filter((g) => !g.targets.every((t) => doneToday.has(pairKey(t.keywordId, t.appId)))))
    .map((g) => ({ g, h: hash(`${today}|${g.key}`) }))
    .sort((a, b) => a.h - b.h)
    .map((x) => x.g);
  stats.groupsSkippedDoneToday = groups.length - todo.length;

  log(
    `users=${data.profiles.length} apps=${set.apps.size}/${data.apps.length} keywords=${set.keywords.length}/${data.keywords.length} ` +
      `groups=${groups.length} todo=${todo.length} skipped(plan)=${JSON.stringify(set.skipped)}`,
  );

  // Missing name always; missing developer only for apps added in the last 7 days
  // (delisted or developer-less apps would otherwise be looked up forever).
  const recent = Date.now() - 7 * 24 * 3600 * 1000;
  const missingMeta = (p: PlatformValue) =>
    [...set.apps.values()].filter((a) => a.platform === p && (!a.name || (!a.developer && Date.parse(a.created_at) > recent)));
  const ios = new RateLimiter(IOS_INTERVAL_MS);
  const android = new RateLimiter(ANDROID_INTERVAL_MS);
  const writer = new RankingWriter(db);
  const fetched = new Map<string, RankingInsert[]>();

  // iOS and Android run in parallel; each queue is sequential.
  const queues = await Promise.allSettled([
    runQueue(db, 'ios', todo.filter((g) => g.platform === 'ios'), missingMeta('ios'), ios, writer, today, deadline, fetched),
    runQueue(db, 'android', todo.filter((g) => g.platform === 'android'), missingMeta('android'), android, writer, today, deadline, fetched),
  ]);
  await writer.flush();
  // Rows already written count as "done today" for backup runs, so alerts for
  // them must go out now even if one queue crashed.

  await sendAlerts(
    db,
    today,
    [...fetched.values()].flat(),
    doneToday,
    set.apps,
    new Map(set.keywords.map((k) => [k.id, k])),
    new Map(data.profiles.map((p) => [p.id, p])),
  );

  const crashed = queues.find((q): q is PromiseRejectedResult => q.status === 'rejected');
  if (crashed) throw crashed.reason;

  const minutes = ((Date.now() - started) / 60_000).toFixed(1);
  log(
    `done in ${minutes} min — groups=${stats.groups} requests(ios=${ios.requests}, android=${android.requests}) ` +
      `rows=${stats.rowsWritten} metadata=${stats.metadataFilled} storeErrors=${stats.storeErrors} ` +
      `skippedDoneToday=${stats.groupsSkippedDoneToday} skippedTimeout=${stats.groupsSkippedTimeout} empty=${stats.groupsEmpty} aborted=${stats.queuesAborted} ` +
      `emails=${stats.emailsSent} emailErrors=${stats.emailErrors}`,
  );
  if (process.env.GITHUB_STEP_SUMMARY) {
    const { appendFileSync } = await import('node:fs');
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `### Rank check ${today}\n\n| metric | value |\n|---|---|\n` +
        Object.entries({ ...stats, iosRequests: ios.requests, androidRequests: android.requests, minutes })
          .map(([k, v]) => `| ${k} | ${v} |`)
          .join('\n') +
        '\n',
    );
  }
}

main().catch((err) => {
  console.error(new Date().toISOString(), 'JOB FAILED:', err);
  process.exit(1);
});
