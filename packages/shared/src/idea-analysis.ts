// Data-driven market analysis for an app-idea page, computed from the niche's top store results.
// Pure and deterministic: the same top_apps give the same text, and every number comes from the stores.
import type { NicheApp } from './ideas';

export type Concentration = 'dominated' | 'moderate' | 'fragmented';
export type IdeaTip = 'smallDemand' | 'longTail' | 'quality' | 'neglect' | 'newcomers' | 'crowdedFresh' | 'nameWords' | 'differentiate';

export interface IdeaAnalysis {
  sample: number;
  totalRatings: number;
  medianRatings: number;
  /** The app with the most ratings and its share (0–100) of all ratings in the sample. */
  leader: { name: string; ratingCount: number; share: number } | null;
  /** Share (0–100) of ratings held by the 3 biggest apps. */
  top3Share: number;
  concentration: Concentration;
  /** Rated apps under 4.5★ (room for a better-quality app). */
  below45: number;
  rated: number;
  medianLaunchYear: number | null;
  oldestYear: number | null;
  /** released in the last 18 months */
  newEntrants: number;
  /** updated in the last 3 months */
  recentlyUpdated: number;
  /** no update for 12+ months */
  stale: number;
  /** Google Play only: sum of the top apps' install estimates. */
  totalInstalls: number | null;
  /** Words (besides the keyword itself) that 2+ competitors put in their app name. */
  nameWords: string[];
  /** Strategy notes, most important first. */
  tips: IdeaTip[];
}

const MONTH = 30.44 * 24 * 3600 * 1000;

const STOPWORDS = new Set(
  'a an and app apps by for free from in it of on or pro plus the to with your you my me new best simple easy lite & - + : |'.split(' '),
);

function median(nums: number[]): number | null {
  if (nums.length === 0) return null;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : Math.round((s[mid - 1]! + s[mid]!) / 2);
}

/** Words that at least two different app names share, excluding the keyword's own words. */
export function sharedNameWords(names: readonly string[], keyword: string, limit = 6): string[] {
  const kw = new Set(keyword.toLowerCase().split(/\s+/));
  const counts = new Map<string, number>();
  for (const name of names) {
    const words = new Set(
      name
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter((w) => w.length >= 3 && !STOPWORDS.has(w) && !kw.has(w) && !kw.has(w.replace(/e?s$/, '')) && !/^\d+$/.test(w)),
    );
    for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([w]) => w);
}

export function analyzeIdea(apps: readonly NicheApp[], keyword: string, now: Date = new Date()): IdeaAnalysis {
  const t = now.getTime();
  const months = (d: string | null) => (d ? (t - new Date(d).getTime()) / MONTH : null);
  const totalRatings = apps.reduce((s, a) => s + Math.max(0, a.ratingCount), 0);
  const byRatings = [...apps].sort((a, b) => b.ratingCount - a.ratingCount);
  const share = (n: number) => (totalRatings > 0 ? Math.round((n / totalRatings) * 100) : 0);
  const lead = byRatings[0];
  const leader = lead && totalRatings > 0 ? { name: lead.name, ratingCount: lead.ratingCount, share: share(lead.ratingCount) } : null;
  const top3Share = share(byRatings.slice(0, 3).reduce((s, a) => s + a.ratingCount, 0));
  const concentration: Concentration = !leader ? 'fragmented' : leader.share >= 50 ? 'dominated' : leader.share >= 25 ? 'moderate' : 'fragmented';

  const ratedApps = apps.filter((a) => a.rating !== null && a.rating > 0 && a.ratingCount > 0);
  const below45 = ratedApps.filter((a) => a.rating! < 4.5).length;
  const years = apps.map((a) => (a.released ? new Date(a.released).getUTCFullYear() : null)).filter((y): y is number => y !== null);
  const newEntrants = apps.filter((a) => {
    const m = months(a.released);
    return m !== null && m <= 18;
  }).length;
  const recentlyUpdated = apps.filter((a) => {
    const m = months(a.updated);
    return m !== null && m <= 3;
  }).length;
  const stale = apps.filter((a) => {
    const m = months(a.updated);
    return m !== null && m >= 12;
  }).length;
  const installs = apps.map((a) => a.installs).filter((n): n is number => typeof n === 'number' && n > 0);
  const nameWords = sharedNameWords(
    apps.map((a) => a.name),
    keyword,
  );
  const medianRatings = median(apps.map((a) => a.ratingCount)) ?? 0;

  const tips: IdeaTip[] = [];
  if (medianRatings < 1_000) tips.push('smallDemand');
  if (concentration === 'dominated') tips.push('longTail');
  if (ratedApps.length > 0 && below45 >= Math.ceil(ratedApps.length / 3)) tips.push('quality');
  if (stale >= 2) tips.push('neglect');
  if (newEntrants >= 2) tips.push('newcomers');
  else if (newEntrants === 0 && stale < 2 && recentlyUpdated >= Math.ceil(apps.length / 2)) tips.push('crowdedFresh');
  if (nameWords.length > 0) tips.push('nameWords');
  if (!tips.includes('quality') && !tips.includes('neglect')) tips.push('differentiate');

  return {
    sample: apps.length,
    totalRatings,
    medianRatings,
    leader,
    top3Share,
    concentration,
    below45,
    rated: ratedApps.length,
    medianLaunchYear: median(years),
    oldestYear: years.length ? Math.min(...years) : null,
    newEntrants,
    recentlyUpdated,
    stale,
    totalInstalls: installs.length ? installs.reduce((s, n) => s + n, 0) : null,
    nameWords,
    tips,
  };
}
