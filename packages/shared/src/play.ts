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

export const PAIN_TOPICS = ['ads', 'subscription', 'bugs', 'login', 'price', 'privacy', 'support'] as const;
export type PainTopic = (typeof PAIN_TOPICS)[number];

const PAIN_RULES: Record<PainTopic, RegExp> = {
  ads: /\b(ads?|advert\w*|commercials?|popups?|pop-ups?)\b/i,
  subscription: /\b(subscri\w+|free trial|auto-?renew\w*|cancel\w*|paywall)\b/i,
  bugs: /\b(crash\w*|bugs?|buggy|glitch\w*|freez\w*|frozen|lag\w*|not working|doesn'?t work|won'?t (open|load|start)|stuck|error)\b/i,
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
