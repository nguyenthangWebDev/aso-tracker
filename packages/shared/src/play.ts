// Google Play "rising apps": pure helpers shared by the worker and the web.
// Installs are Play's public bucket/estimate, never exact — the UI says so.

import { addDays } from './dates';

/** Play shows dates like "Nov 25, 2022" (day granularity, UTC-ish). null when missing or unparsable. */
export function parseReleased(text: unknown): string | null {
  if (typeof text !== 'string' || !text.trim()) return null;
  const ms = Date.parse(`${text.trim()} UTC`);
  if (!Number.isFinite(ms)) return null;
  const iso = new Date(ms).toISOString().slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : null;
}

/** Whole days between two ISO dates (b - a). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

/** Estimated installs per day since release (age counted as at least 1 day). null if age is unknown. */
export function installsPerDay(installs: number, released: string | null, today: string): number | null {
  if (released === null || !Number.isFinite(installs) || installs <= 0) return null;
  const age = daysBetween(released, today);
  if (age < 0) return null;
  return installs / Math.max(age, 1);
}

export const RISING_MAX_AGE_DAYS = 365;
export const RISING_MIN_INSTALLS = 10_000;

/** App Store has no install counts: the number of user ratings is the traction signal. */
export const IOS_RISING_MIN_RATINGS = 100;

export interface RisingCandidate {
  released: string | null;
  max_installs: number;
}

/** An app is "rising" when it is young but already has real traction (`minValue` installs, or ratings on iOS). */
export function isRising(a: RisingCandidate, today: string, minValue: number = RISING_MIN_INSTALLS): boolean {
  if (a.released === null) return false;
  const age = daysBetween(a.released, today);
  return age >= 0 && age <= RISING_MAX_AGE_DAYS && a.max_installs >= minValue;
}

/** iTunes releaseDate ("2022-11-26T08:00:00Z") → "2022-11-26", else null. */
export function parseIosReleased(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(v);
  return m && Number.isFinite(Date.parse(`${m[1]}T00:00:00Z`)) ? m[1]! : null;
}

/** "1.6M", "850K", "42K+" style label from an install count. */
export function compactNumber(n: number): string {
  if (n >= 1_000_000_000) return `${trim(n / 1_000_000_000)}B`;
  if (n >= 1_000_000) return `${trim(n / 1_000_000)}M`;
  if (n >= 1_000) return `${trim(n / 1_000)}K`;
  return String(Math.round(n));
}
function trim(x: number): string {
  return x >= 100 ? String(Math.round(x)) : x.toFixed(1).replace(/\.0$/, '');
}

// ---- 1–2 star review pain points (fixed keyword rules, no AI) ----

export const PAIN_TOPICS = ['ads', 'subscription', 'bugs', 'performance', 'ux', 'features', 'content', 'login', 'price', 'privacy', 'support'] as const;
export type PainTopic = (typeof PAIN_TOPICS)[number];

const PAIN_RULES: Record<PainTopic, RegExp> = {
  ads: /\b(ads?|advert\w*|commercials?|popups?|pop-ups?)\b/i,
  subscription: /\b(subscri\w+|free trial|auto-?renew\w*|cancel\w*|paywall)\b/i,
  bugs: /\b(crash\w*|bugs?|buggy|glitch\w*|freez\w*|frozen|not working|doesn'?t work|won'?t (open|load|start)|stuck|error)\b/i,
  performance: /\b(slow\w*|lag\w*|battery|drain\w*|overheat\w*|heats?|storage|loading|takes (forever|too long))\b/i,
  ux: /\b(confus\w*|hard to (use|find|navigate|understand)|difficult|complicated|interface|layout|navigation|unintuitive|clunky|ugly)\b/i,
  features: /\b(missing|lacks?|lacking|wish|should (add|have)|please add|add (an? )?(option|feature)|no option|can'?t (change|customi[sz]e|export|edit|undo)|need\w* (a |an )?(feature|option))\b/i,
  content: /\b(boring|repetitive|same (thing|level|ads)|too (easy|hard)|no content|nothing (new|to do)|not fun|pointless|useless)\b/i,
  login: /\b(log ?in|sign ?in|sign ?up|account|password|verification|otp)\b/i,
  price: /\b(expensive|overpriced|too much|rip-?off|scam|waste of money|pay ?wall|money)\b/i,
  privacy: /\b(privacy|permissions?|tracking|spyware|data|personal information)\b/i,
  support: /\b(customer (support|service)|no support|refund\w*|no response|support)\b/i,
};

/** Which pain topics a single review text mentions. */
export function classifyReview(text: string): PainTopic[] {
  return PAIN_TOPICS.filter((t) => PAIN_RULES[t].test(text));
}

export interface PainSummary {
  /** reviews analysed */
  n: number;
  /** reviews mentioning each topic */
  counts: Partial<Record<PainTopic, number>>;
}

export function summarizePain(texts: readonly string[]): PainSummary {
  const counts: Partial<Record<PainTopic, number>> = {};
  let n = 0;
  for (const text of texts) {
    if (typeof text !== 'string' || !text.trim()) continue;
    n++;
    for (const t of classifyReview(text)) counts[t] = (counts[t] ?? 0) + 1;
  }
  return { n, counts };
}

export function mergePain(list: readonly (PainSummary | null | undefined)[]): PainSummary {
  const out: PainSummary = { n: 0, counts: {} };
  for (const p of list) {
    if (!p) continue;
    out.n += p.n;
    for (const t of PAIN_TOPICS) {
      const c = p.counts[t];
      if (c) out.counts[t] = (out.counts[t] ?? 0) + c;
    }
  }
  return out;
}

/** Share (0–100, rounded) of reviews mentioning a topic; null with fewer than `minN` reviews. */
export function painShare(p: PainSummary, topic: PainTopic, minN = 30): number | null {
  if (p.n < minN) return null;
  return Math.round(((p.counts[topic] ?? 0) / p.n) * 100);
}

export const PLAY_RETENTION_DAYS = 45;
export function playCutoff(today: string): string {
  return addDays(today, -PLAY_RETENTION_DAYS);
}

/** Per-app detail blob written by the worker (screenshots, short description, monetization signals). */
export interface AppDetails {
  v: 1;
  screenshots: string[];
  description: string;
  summary: string | null;
  histogram: Record<'1' | '2' | '3' | '4' | '5', number> | null;
  priceText: string | null;
  /** in-app purchases offered (Google Play only; null = unknown) */
  iap: boolean | null;
  iapRange: string | null;
  /** contains ads (Google Play only; null = unknown) */
  ads: boolean | null;
  contentRating: string | null;
  version: string | null;
  updated: string | null;
}

const httpsList = (v: unknown, max: number): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && x.startsWith('https://')))].slice(0, max) : [];
/** Postgres jsonb rejects NUL (\u0000) and lone surrogates, which store descriptions occasionally contain. */
export const cleanText = (v: string) => v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '');
const strOrNull = (v: unknown, max = 200): string | null => {
  const t = typeof v === 'string' ? cleanText(v).trim() : '';
  return t ? t.slice(0, max) : null;
};
const boolOrNull = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : null);

/** google-play-scraper app() result → details. */
export function playDetails(raw: Record<string, unknown>): AppDetails {
  const h = raw.histogram as Record<string, unknown> | undefined;
  const histogram = h && ['1', '2', '3', '4', '5'].every((k) => typeof h[k] === 'number')
    ? { '1': h['1'] as number, '2': h['2'] as number, '3': h['3'] as number, '4': h['4'] as number, '5': h['5'] as number }
    : null;
  const updatedMs = typeof raw.updated === 'number' ? raw.updated : NaN;
  return {
    v: 1,
    screenshots: httpsList(raw.screenshots, 8),
    description: strOrNull(raw.description, 700) ?? '',
    summary: strOrNull(raw.summary),
    histogram,
    priceText: strOrNull(raw.priceText, 40),
    iap: boolOrNull(raw.offersIAP),
    iapRange: strOrNull(raw.IAPRange, 40),
    ads: boolOrNull(raw.adSupported),
    contentRating: strOrNull(raw.contentRating, 40),
    version: strOrNull(raw.version, 40),
    updated: Number.isFinite(updatedMs) ? new Date(updatedMs).toISOString().slice(0, 10) : null,
  };
}

/** iTunes lookup result → details. */
export function iosDetails(raw: Record<string, unknown>): AppDetails {
  return {
    v: 1,
    screenshots: httpsList(raw.screenshotUrls, 8),
    description: strOrNull(raw.description, 700) ?? '',
    summary: null,
    histogram: null,
    priceText: strOrNull(raw.formattedPrice, 40),
    iap: null,
    iapRange: null,
    ads: null,
    contentRating: strOrNull(raw.contentAdvisoryRating, 40),
    version: strOrNull(raw.version, 40),
    updated: parseIosReleased(raw.currentVersionReleaseDate),
  };
}

/** In-app purchases listed on an App Store page, duplicates merged (the store repeats the same row per storefront variant). */
export interface IapInfo {
  checked_on: string;
  items: { title: string; price: string; n: number }[];
}

/** Pull the "In-App Purchases" rows (title + price) out of an apps.apple.com page. Empty when the app lists none. */
export function parseAppStoreIap(html: string): IapInfo['items'] {
  const marker = html.indexOf('"title":"In-App Purchases"');
  if (marker < 0) return [];
  const key = html.indexOf('"items":[', marker);
  if (key < 0 || key - marker > 200) return [];
  const start = key + '"items":'.length;
  let depth = 0;
  let inStr = false;
  let end = -1;
  for (let i = start; i < html.length && i < start + 200_000; i++) {
    const c = html[i];
    if (inStr) {
      if (c === '\\') i++;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === '[') depth++;
    else if (c === ']' && --depth === 0) {
      end = i + 1;
      break;
    }
  }
  if (end < 0) return [];
  let raw: unknown;
  try {
    raw = JSON.parse(html.slice(start, end));
  } catch {
    return [];
  }
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, { title: string; price: string; n: number }>();
  for (const r of raw as Record<string, unknown>[]) {
    const title = typeof r?.leadingText === 'string' ? r.leadingText.trim().slice(0, 100) : '';
    const price = typeof r?.trailingText === 'string' ? r.trailingText.trim().slice(0, 30) : '';
    if (!title || !price) continue;
    const k = `${title}\u0000${price}`;
    const cur = merged.get(k);
    if (cur) cur.n++;
    else merged.set(k, { title, price, n: 1 });
  }
  return [...merged.values()].slice(0, 40);
}

/** Strip NUL / lone surrogates from every string in a value (Postgres json rejects them) before it goes to the DB. */
export function deepClean<T>(value: T): T {
  if (typeof value === 'string') return cleanText(value) as T;
  if (Array.isArray(value)) return value.map(deepClean) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, deepClean(v)])) as T;
  }
  return value;
}
