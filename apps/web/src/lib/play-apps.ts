import 'server-only';
import {
  IOS_RISING_MIN_RATINGS,
  PAIN_TOPICS,
  RISING_MAX_AGE_DAYS,
  RISING_MIN_INSTALLS,
  addDays,
  daysBetween,
  installsPerDay,
  isRising,
  mergePain,
  painShare,
  utcToday,
  type PainSummary,
  type PainTopic,
  type AppDetails,
  type PlayAppRow,
  type PlatformValue,
} from '@aso/shared';
import { createPublicClient } from './supabase/public';

export interface RisingApp {
  id: string;
  name: string;
  developer: string | null;
  icon: string | null;
  genre: string | null;
  released: string;
  installs: number;
  perDay: number;
  score: number | null;
  ageDays: number;
}

export interface GenrePain {
  genre: string;
  apps: number;
  n: number;
  /** topics sorted by share, only those with a share ≥ 1% */
  topics: { topic: PainTopic; pct: number }[];
}

export interface RisingData {
  today: string;
  /** published today */
  publishedToday: RisingApp[];
  /** published in the last 7 days (includes today), newest first */
  recent: RisingApp[];
  /** fastest growing (estimated installs per day since release) */
  fastest: RisingApp[];
  pain: GenrePain[];
  total: number;
}

type RisingRow = Pick<PlayAppRow, 'app_id' | 'name' | 'developer' | 'icon' | 'genre' | 'released' | 'max_installs' | 'score' | 'pain'>;

function toApp(a: RisingRow, today: string): RisingApp | null {
  if (!a.released || !a.name) return null;
  const perDay = installsPerDay(a.max_installs, a.released, today) ?? 0;
  return {
    id: a.app_id,
    name: a.name,
    developer: a.developer,
    icon: a.icon,
    genre: a.genre,
    released: a.released,
    installs: a.max_installs,
    perDay,
    score: a.score,
    ageDays: daysBetween(a.released, today),
  };
}

/** Minimum 1–2 star reviews behind a category's complaint shares (iOS reads fewer reviews per app). */
export const GENRE_MIN_REVIEWS: Record<PlatformValue, number> = { android: 150, ios: 80 };

/**
 * Public pages are cached (ISR): a failed query throws so the previous good page stays.
 * A table with no rows yields empty lists (the home block then hides itself).
 */
const RISING_COLS_IOS = 'app_id,name,developer,icon,genre,released,ratings,score,pain';
const RISING_COLS_PLAY = 'app_id,name,developer,icon,genre,released,min_installs,max_installs,score,ratings,pain';

export async function getRisingData(store: PlatformValue = 'android'): Promise<RisingData> {
  const today = utcToday();
  const db = createPublicClient();
  const since = addDays(today, -RISING_MAX_AGE_DAYS);
  let rows: RisingRow[];
  if (store === 'ios') {
    // iTunes has no install counts: ratings stand in for traction (max_installs holds the ratings count).
    const { data, error } = await db.from('ios_apps').select(RISING_COLS_IOS).gte('released', since).order('ratings', { ascending: false }).limit(1000);
    if (error) throw new Error(`ios_apps: ${error.message}`);
    rows = (data ?? []).map((r) => ({ ...r, min_installs: r.ratings, max_installs: r.ratings, ratings: r.ratings }));
  } else {
    const { data, error } = await db.from('play_apps').select(RISING_COLS_PLAY).gte('released', since).order('max_installs', { ascending: false }).limit(1000);
    if (error) throw new Error(`play_apps: ${error.message}`);
    rows = (data ?? []) as RisingRow[];
  }
  const minValue = store === 'ios' ? IOS_RISING_MIN_RATINGS : RISING_MIN_INSTALLS;
  const minReviews = GENRE_MIN_REVIEWS[store];

  const apps = rows.map((r) => toApp(r, today)).filter((a): a is RisingApp => a !== null && a.ageDays >= 0);
  const recent = apps
    .filter((a) => a.ageDays <= 7)
    .sort((a, b) => (a.released === b.released ? b.installs - a.installs : b.released.localeCompare(a.released)))
    .slice(0, 12);
  const rising = rows.filter((r) => isRising(r, today, minValue));
  const fastest = rising
    .map((r) => toApp(r, today))
    .filter((a): a is RisingApp => a !== null)
    .sort((a, b) => b.perDay - a.perDay)
    .slice(0, 30);

  const byGenre = new Map<string, { apps: number; list: PainSummary[] }>();
  for (const r of rising) {
    if (!r.pain || !r.genre) continue;
    const g = byGenre.get(r.genre) ?? { apps: 0, list: [] };
    g.apps++;
    g.list.push(r.pain);
    byGenre.set(r.genre, g);
  }
  const pain: GenrePain[] = [...byGenre.entries()]
    .map(([genre, g]) => {
      const merged = mergePain(g.list);
      const topics = PAIN_TOPICS.map((topic) => ({ topic, pct: painShare(merged, topic, minReviews) ?? 0 }))
        .filter((t) => t.pct >= 1)
        .sort((a, b) => b.pct - a.pct);
      return { genre, apps: g.apps, n: merged.n, topics };
    })
    .filter((g) => g.n >= minReviews && g.topics.length > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 12);

  return { today, publishedToday: recent.filter((a) => a.released === today), recent, fastest, pain, total: rising.length };
}

export { RISING_MIN_INSTALLS };

/** "PHOTOGRAPHY" → "Photography", "GAME_PUZZLE" → "Puzzle games" style label. */
export function genreLabel(genre: string): string {
  const g = genre.startsWith('GAME_') ? `${genre.slice(5)} GAMES` : genre;
  const s = g.replace(/_/g, ' ').toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const playLink = (id: string) => `https://play.google.com/store/apps/details?id=${encodeURIComponent(id)}`;
export const appStoreLink = (id: string) => `https://apps.apple.com/app/id${encodeURIComponent(id)}`;

export interface AppDetailData {
  store: PlatformValue;
  app: RisingApp;
  details: AppDetails | null;
  pain: PainSummary | null;
  today: string;
  /** installs (Play) or ratings (App Store) */
  free: boolean;
  /** Share of 1–2★ reviews per topic across rising apps of the same category (null: too few reviews). */
  genreAvg: Partial<Record<PainTopic, number>> | null;
  /** Where the app sits in today's "All apps" charts, per country (empty when it is in none). */
  ranks: ChartRank[];
  /** Daily positions for the last 30 days (oldest first), from app_rank_history. */
  history: RankHistoryRow[];
  /** App Store in-app purchases (merged duplicates); null = not looked up yet. */
  iapItems: { title: string; price: string }[] | null;
  /** Versions seen on the store page, newest first. */
  versions: { version: string; updated_on: string | null; first_seen: string }[];
}

export async function appVersions(store: PlatformValue, id: string) {
  const { data, error } = await createPublicClient()
    .from('app_versions')
    .select('version, updated_on, first_seen')
    .eq('platform', store)
    .eq('app_id', id)
    .limit(100);
  if (error) {
    console.error('app_versions:', error.message);
    return [];
  }
  return (data ?? []).sort((a, b) => (b.updated_on ?? b.first_seen).localeCompare(a.updated_on ?? a.first_seen)).slice(0, 12);
}

export type RankHistoryRow = { country: string; chart: 'free' | 'grossing'; checked_on: string; rank: number };

export async function rankHistory(store: PlatformValue, id: string, today: string): Promise<RankHistoryRow[]> {
  const { data, error } = await createPublicClient()
    .from('app_rank_history')
    .select('country, chart, checked_on, rank')
    .eq('platform', store)
    .eq('app_id', id)
    .gte('checked_on', addDays(today, -30))
    .order('checked_on', { ascending: true })
    .limit(1000);
  if (error) {
    console.error('app_rank_history:', error.message);
    return [];
  }
  return data ?? [];
}

export interface ChartRank {
  country: string;
  chart: 'free' | 'grossing';
  rank: number;
  /** yesterday's position; null = was not in the chart, undefined = no earlier chart stored */
  prev: number | null | undefined;
  /** Chart neighbours: up to 3 apps above and 3 below, plus the app itself. */
  around: { id: string; name: string; rank: number; page: boolean }[];
}

/** Positions in the stored "All apps" Top Free / Top Grossing charts (latest day vs the one before). */
export async function chartRanks(store: PlatformValue, id: string, history: RankHistoryRow[]): Promise<ChartRank[]> {
  // Ranks come from the small app_rank_history rows; the full top_charts.items arrays (~25 KB each) are never read here.
  const latest = history.reduce((m, r) => (r.checked_on > m ? r.checked_on : m), '');
  if (!latest) return [];
  const now = history.filter((r) => r.checked_on === latest);
  const prevOf = (country: string, chart: string) =>
    history.filter((r) => r.country === country && r.chart === chart && r.checked_on < latest).sort((a, b) => b.checked_on.localeCompare(a.checked_on))[0]?.rank;
  const db = createPublicClient();
  const filters = now.map((r) => `and(country.eq.${r.country},chart.eq.${r.chart},rank.gte.${Math.max(1, r.rank - 3)},rank.lte.${r.rank + 3})`);
  const near: { country: string; chart: string; app_id: string; rank: number }[] = [];
  for (let i = 0; i < filters.length; i += 40) {
    const { data, error } = await db
      .from('app_rank_history')
      .select('country, chart, app_id, rank')
      .eq('platform', store)
      .eq('checked_on', latest)
      .or(filters.slice(i, i + 40).join(','))
      .limit(1000);
    if (error) {
      console.error('app_rank_history near:', error.message);
      break;
    }
    near.push(...(data ?? []));
  }
  const ids = [...new Set(near.map((n) => n.app_id))];
  const names = new Map<string, string>();
  for (let i = 0; i < ids.length; i += 100) {
    const { data } = await db
      .from(store === 'ios' ? 'ios_apps' : 'play_apps')
      .select('app_id, name')
      .in('app_id', ids.slice(i, i + 100))
      .not('released', 'is', null)
      .not('name', 'is', null);
    for (const r of data ?? []) if (r.name) names.set(r.app_id, r.name);
  }
  const out: ChartRank[] = now.map((r) => {
    const prev = prevOf(r.country, r.chart);
    const around = near
      .filter((n) => n.country === r.country && n.chart === r.chart && (n.app_id === id || names.has(n.app_id)))
      .sort((a, b) => a.rank - b.rank)
      .map((n) => ({ id: n.app_id, name: names.get(n.app_id) ?? '', rank: n.rank, page: n.app_id !== id }));
    return { country: r.country, chart: r.chart, rank: r.rank, prev, around };
  });
  return out.sort((a, b) => a.rank - b.rank);
}

/** Category benchmark for one app page: merge the pain summaries of up to 300 rising apps in the genre. */
async function genreAverage(store: PlatformValue, genre: string | null, excludeId: string, today: string): Promise<Partial<Record<PainTopic, number>> | null> {
  if (!genre) return null;
  const { data, error } = await createPublicClient()
    .from(store === 'ios' ? 'ios_apps' : 'play_apps')
    .select('pain')
    .eq('genre', genre)
    .neq('app_id', excludeId)
    .gte('released', addDays(today, -RISING_MAX_AGE_DAYS))
    .not('pain', 'is', null)
    .limit(300);
  if (error) throw new Error(`genre pain: ${error.message}`);
  const merged = mergePain((data ?? []).map((r) => r.pain as PainSummary | null));
  const minN = GENRE_MIN_REVIEWS[store];
  if (merged.n < minN) return null;
  const out: Partial<Record<PainTopic, number>> = {};
  for (const t of PAIN_TOPICS) out[t] = painShare(merged, t, minN) ?? 0;
  return out;
}

/** One app for its detail page; null when unknown (→ 404). Throws on DB errors so ISR keeps the old page. */
export async function getAppDetail(store: PlatformValue, id: string): Promise<AppDetailData | null> {
  const today = utcToday();
  const db = createPublicClient();
  if (store === 'ios') {
    if (!/^\d{3,15}$/.test(id)) return null;
    const { data, error } = await db.from('ios_apps').select('*').eq('app_id', id).maybeSingle();
    if (error) throw new Error(`ios_apps: ${error.message}`);
    if (!data) return null;
    const app = toApp({ ...data, min_installs: data.ratings, max_installs: data.ratings } as PlayAppRow, today);
    if (!app) return null;
    const history = await rankHistory(store, id, today);
  return { store, app, details: data.details, pain: data.pain, today, free: data.free, genreAvg: await genreAverage(store, app.genre, id, today), ranks: await chartRanks(store, id, history), history, iapItems: data.iap ? data.iap.items.map(({ title, price }) => ({ title, price })).sort((a, b) => (parseFloat(a.price.replace(/[^\d.]/g, '')) || 0) - (parseFloat(b.price.replace(/[^\d.]/g, '')) || 0)) : null, versions: await appVersions(store, id) };
  }
  if (!/^[A-Za-z0-9._]{3,200}$/.test(id)) return null;
  const { data, error } = await db.from('play_apps').select('*').eq('app_id', id).maybeSingle();
  if (error) throw new Error(`play_apps: ${error.message}`);
  if (!data) return null;
  const app = toApp(data, today);
  if (!app) return null;
  const history = await rankHistory(store, id, today);
  return { store, app, details: data.details, pain: data.pain, today, free: data.free, genreAvg: await genreAverage(store, app.genre, id, today), ranks: await chartRanks(store, id, history), history, iapItems: null, versions: await appVersions(store, id) };
}

export interface OpportunityApp {
  id: string;
  name: string;
  icon: string | null;
  pct: number;
}

export interface Opportunity {
  genre: string;
  topic: PainTopic;
  /** share of 1–2 star reviews in the category that mention the topic */
  pct: number;
  /** low-star reviews analysed in the category */
  n: number;
  apps: number;
  /** rising apps with the highest share on this topic */
  examples: OpportunityApp[];
}

export interface OpportunityData {
  store: PlatformValue;
  /** genre → topic → pct, for the heat table */
  matrix: { genre: string; n: number; apps: number; pct: Record<PainTopic, number> }[];
  top: Opportunity[];
}

/** Where users of fast-growing new apps are unhappy, by category — the "what to build better" view. */
export async function getOpportunities(store: PlatformValue): Promise<OpportunityData> {
  const today = utcToday();
  const db = createPublicClient();
  const since = addDays(today, -RISING_MAX_AGE_DAYS);
  type Row = { app_id: string; name: string | null; icon: string | null; genre: string | null; released: string | null; value: number; pain: PainSummary | null };
  let rows: Row[];
  if (store === 'ios') {
    const { data, error } = await db.from('ios_apps').select('app_id,name,icon,genre,released,ratings,pain').gte('released', since).order('ratings', { ascending: false }).limit(1000);
    if (error) throw new Error(`ios_apps: ${error.message}`);
    rows = (data ?? []).map((r) => ({ ...r, value: r.ratings }));
  } else {
    const { data, error } = await db.from('play_apps').select('app_id,name,icon,genre,released,max_installs,pain').gte('released', since).order('max_installs', { ascending: false }).limit(1000);
    if (error) throw new Error(`play_apps: ${error.message}`);
    rows = (data ?? []).map((r) => ({ ...r, value: r.max_installs }));
  }
  const minValue = store === 'ios' ? IOS_RISING_MIN_RATINGS : RISING_MIN_INSTALLS;
  const minN = GENRE_MIN_REVIEWS[store];
  const byGenre = new Map<string, Row[]>();
  for (const r of rows) {
    if (!r.pain || !r.genre || !r.name || !isRising({ released: r.released, max_installs: r.value }, today, minValue)) continue;
    byGenre.set(r.genre, [...(byGenre.get(r.genre) ?? []), r]);
  }
  const matrix: OpportunityData['matrix'] = [];
  const top: Opportunity[] = [];
  for (const [genre, list] of byGenre) {
    const merged = mergePain(list.map((r) => r.pain));
    if (merged.n < minN) continue;
    const pct = {} as Record<PainTopic, number>;
    for (const t of PAIN_TOPICS) pct[t] = painShare(merged, t, minN) ?? 0;
    matrix.push({ genre, n: merged.n, apps: list.length, pct });
    for (const t of PAIN_TOPICS) {
      if (pct[t] < 8) continue;
      const examples = list
        .map((r) => ({ id: r.app_id, name: r.name as string, icon: r.icon, pct: painShare(r.pain as PainSummary, t, 15) ?? 0 }))
        .filter((e) => e.pct >= 8)
        .sort((a, b) => b.pct - a.pct)
        .slice(0, 3);
      top.push({ genre, topic: t, pct: pct[t], n: merged.n, apps: list.length, examples });
    }
  }
  matrix.sort((a, b) => b.n - a.n);
  top.sort((a, b) => b.pct - a.pct || b.n - a.n);
  return { store, matrix: matrix.slice(0, 20), top: top.slice(0, 18) };
}

/**
 * Which of these store ids have an app page (/rising-apps/<store>/<id>): a row with a name and a
 * release date. Used to link chart and idea lists to our page instead of the store.
 * Never throws: on a DB error the lists simply keep their store links.
 */
export async function appsWithPage(store: PlatformValue, ids: readonly string[]): Promise<Set<string>> {
  const out = new Set<string>();
  const unique = [...new Set(ids)];
  const db = createPublicClient();
  for (let i = 0; i < unique.length; i += 100) {
    const { data, error } = await db
      .from(store === 'ios' ? 'ios_apps' : 'play_apps')
      .select('app_id')
      .in('app_id', unique.slice(i, i + 100))
      .not('released', 'is', null)
      .not('name', 'is', null);
    if (error) {
      console.error(`appsWithPage: ${error.message}`);
      return out;
    }
    for (const r of data ?? []) out.add(r.app_id);
  }
  return out;
}
