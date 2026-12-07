// Pure functions: apply plan limits, group keywords so each (platform, term,
// country) is fetched ONCE, and turn search results into rankings rows.

import { getPlan, type PlatformValue } from '@aso/shared';

export interface ProfileLite {
  id: string;
  email: string;
  plan: string;
  alerts_enabled: boolean;
}

export interface AppLite {
  id: string;
  user_id: string;
  platform: PlatformValue;
  store_id: string;
  country: string;
  name: string | null;
  developer: string | null;
  parent_app_id: string | null;
  created_at: string;
}

export interface KeywordLite {
  id: string;
  user_id: string;
  app_id: string;
  term: string;
  country: string;
  created_at: string;
}

export interface Target {
  keywordId: string;
  appId: string;
  storeId: string;
  /** true for the main app (alerts are only sent for main apps) */
  isMain: boolean;
}

export interface Group {
  key: string;
  platform: PlatformValue;
  term: string;
  country: string;
  targets: Target[];
}

export interface RankingInsert {
  keyword_id: string;
  app_id: string;
  rank: number | null;
  checked_on: string;
}

const byAge = <T extends { created_at: string; id: string }>(a: T, b: T) =>
  a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

export interface TrackingSet {
  apps: Map<string, AppLite>;
  keywords: KeywordLite[];
  /** main app id → tracked competitor apps */
  competitors: Map<string, AppLite[]>;
  skipped: { apps: number; competitors: number; keywords: number };
}

/**
 * Keep only what each user's plan allows, oldest first. A downgraded user keeps
 * their data, but only the N oldest items are checked.
 */
export function applyPlanLimits(
  profiles: readonly ProfileLite[],
  apps: readonly AppLite[],
  keywords: readonly KeywordLite[],
): TrackingSet {
  const planOf = new Map(profiles.map((p) => [p.id, getPlan(p.plan)]));
  const plan = (userId: string) => planOf.get(userId) ?? getPlan('free');
  const skipped = { apps: 0, competitors: 0, keywords: 0 };

  const mainByUser = new Map<string, AppLite[]>();
  const compsByParent = new Map<string, AppLite[]>();
  for (const a of apps) {
    if (a.parent_app_id === null) {
      const list = mainByUser.get(a.user_id) ?? [];
      list.push(a);
      mainByUser.set(a.user_id, list);
    } else {
      const list = compsByParent.get(a.parent_app_id) ?? [];
      list.push(a);
      compsByParent.set(a.parent_app_id, list);
    }
  }

  const tracked = new Map<string, AppLite>();
  const competitors = new Map<string, AppLite[]>();
  for (const [userId, mains] of mainByUser) {
    const p = plan(userId);
    const sorted = [...mains].sort(byAge);
    skipped.apps += Math.max(0, sorted.length - p.maxApps);
    for (const main of sorted.slice(0, p.maxApps)) {
      tracked.set(main.id, main);
      const comps = [...(compsByParent.get(main.id) ?? [])]
        .filter((c) => c.user_id === main.user_id && c.platform === main.platform)
        .sort(byAge);
      skipped.competitors += Math.max(0, comps.length - p.maxCompetitorsPerApp);
      const kept = comps.slice(0, p.maxCompetitorsPerApp);
      for (const c of kept) tracked.set(c.id, c);
      competitors.set(main.id, kept);
    }
  }

  const kwByUser = new Map<string, KeywordLite[]>();
  for (const k of keywords) {
    const app = tracked.get(k.app_id);
    if (!app || app.parent_app_id !== null || app.user_id !== k.user_id) {
      skipped.keywords++;
      continue;
    }
    const list = kwByUser.get(k.user_id) ?? [];
    list.push(k);
    kwByUser.set(k.user_id, list);
  }
  const trackedKeywords: KeywordLite[] = [];
  for (const [userId, list] of kwByUser) {
    const max = plan(userId).maxKeywords;
    const sorted = [...list].sort(byAge);
    skipped.keywords += Math.max(0, sorted.length - max);
    trackedKeywords.push(...sorted.slice(0, max));
  }

  return { apps: tracked, keywords: trackedKeywords, competitors, skipped };
}

export function groupKey(platform: string, term: string, country: string): string {
  return `${platform}|${country}|${term}`;
}

/** One group per (platform, term, country) → one store request per group. */
export function buildGroups(set: TrackingSet): Group[] {
  const groups = new Map<string, Group>();
  for (const k of set.keywords) {
    const main = set.apps.get(k.app_id);
    if (!main) continue;
    const key = groupKey(main.platform, k.term, k.country);
    let g = groups.get(key);
    if (!g) {
      g = { key, platform: main.platform, term: k.term, country: k.country, targets: [] };
      groups.set(key, g);
    }
    g.targets.push({ keywordId: k.id, appId: main.id, storeId: main.store_id, isMain: true });
    for (const c of set.competitors.get(main.id) ?? []) {
      g.targets.push({ keywordId: k.id, appId: c.id, storeId: c.store_id, isMain: false });
    }
  }
  return [...groups.values()];
}

/** rank = 1-based position of the app in the result list, or null if absent. */
export function computeRankings(resultIds: readonly string[], targets: readonly Target[], checkedOn: string): RankingInsert[] {
  const position = new Map<string, number>();
  resultIds.forEach((id, i) => {
    if (!position.has(id)) position.set(id, i + 1);
  });
  return targets.map((t) => ({
    keyword_id: t.keywordId,
    app_id: t.appId,
    rank: position.get(t.storeId) ?? null,
    checked_on: checkedOn,
  }));
}

export const pairKey = (keywordId: string, appId: string) => `${keywordId}:${appId}`;
