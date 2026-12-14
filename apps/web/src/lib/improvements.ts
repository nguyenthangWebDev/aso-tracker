import { PAIN_TOPICS, daysBetween, painShare, type AppDetails, type PainSummary, type PainTopic } from '@aso/shared';

/**
 * "What could be improved" on a rising app page: fixed rules over public data (no AI).
 * Ordered by how strong the signal is; the page shows at most MAX_ITEMS.
 */
export type Improvement =
  | { kind: 'topic'; topic: PainTopic; pct: number; avg: number | null }
  | { kind: 'lowStar'; pct: number }
  | { kind: 'stale'; days: number }
  | { kind: 'fewShots'; n: number }
  | { kind: 'shortDesc' };

export const MAX_ITEMS = 5;
/** Min share of the app's 1–2★ reviews for a complaint to count. */
const TOPIC_MIN_PCT = 10;
/** App reviews needed before its own shares mean anything. */
const APP_MIN_REVIEWS = 20;
const LOW_STAR_PCT = 20;
const STALE_DAYS = 60;
const MIN_SHOTS = 4;
const SHORT_DESC = 300;

export function improvementPlan(input: {
  pain: PainSummary | null;
  /** Category average share per topic (null when the category has too few reviews). */
  genreAvg: Partial<Record<PainTopic, number>> | null;
  details: AppDetails | null;
  today: string;
}): Improvement[] {
  const { pain, genreAvg, details, today } = input;
  const scored: Array<{ item: Improvement; weight: number }> = [];

  if (pain) {
    for (const topic of PAIN_TOPICS) {
      const pct = painShare(pain, topic, APP_MIN_REVIEWS);
      if (pct === null || pct < TOPIC_MIN_PCT) continue;
      const avg = genreAvg?.[topic] ?? null;
      // Worse than the category counts double: that is where a competitor can win.
      scored.push({ item: { kind: 'topic', topic, pct, avg }, weight: pct + Math.max(0, pct - (avg ?? pct)) });
    }
  }

  const hist = details?.histogram;
  if (hist) {
    const total = hist['1'] + hist['2'] + hist['3'] + hist['4'] + hist['5'];
    const pct = total > 0 ? Math.round((hist['1'] / total) * 100) : 0;
    if (total >= 50 && pct >= LOW_STAR_PCT) scored.push({ item: { kind: 'lowStar', pct }, weight: pct });
  }
  if (details?.updated) {
    const days = daysBetween(details.updated, today);
    if (days >= STALE_DAYS) scored.push({ item: { kind: 'stale', days }, weight: 15 });
  }
  if (details) {
    const shots = new Set(details.screenshots).size;
    if (shots < MIN_SHOTS) scored.push({ item: { kind: 'fewShots', n: shots }, weight: 8 });
    if (details.description.trim().length < SHORT_DESC) scored.push({ item: { kind: 'shortDesc' }, weight: 5 });
  }

  return scored
    .sort((a, b) => b.weight - a.weight)
    .slice(0, MAX_ITEMS)
    .map((s) => s.item);
}
