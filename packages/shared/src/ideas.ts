// App ideas: curated indie-friendly niches + a transparent opportunity score
// computed from the top results of each niche keyword in the stores.

export interface IdeaSeed {
  keyword: string;
  category: IdeaCategory;
  /** One-line app idea a maker could build in this niche. */
  pitch: string;
}

export type IdeaCategory = 'Health' | 'Productivity' | 'Finance' | 'Education' | 'Lifestyle' | 'Utilities' | 'Photo & Video';

export const IDEA_CATEGORIES: readonly IdeaCategory[] = [
  'Productivity',
  'Health',
  'Finance',
  'Education',
  'Lifestyle',
  'Utilities',
  'Photo & Video',
];

export const IDEA_COUNTRIES: readonly string[] = ['us'];

/** Top search results stored per niche (shown on the idea page and used by the market analysis). */
export const IDEA_TOP_APPS = 10;
/** The opportunity score only looks at the first few results, so it stays comparable over time. */
export const IDEA_SCORE_APPS = 5;

export const IDEA_SEEDS: readonly IdeaSeed[] = [
  // Productivity
  { keyword: 'habit tracker', category: 'Productivity', pitch: 'A habit tracker built around streaks and home-screen widgets, no account needed.' },
  { keyword: 'pomodoro timer', category: 'Productivity', pitch: 'A focus timer that pairs Pomodoro sessions with a simple task list and weekly stats.' },
  { keyword: 'time tracker', category: 'Productivity', pitch: 'One-tap time tracking for freelancers with invoice-ready weekly reports.' },
  { keyword: 'daily planner', category: 'Productivity', pitch: 'A minimal day planner mixing time blocks, to-dos and a daily note.' },
  { keyword: 'to do list widget', category: 'Productivity', pitch: 'A widget-first to-do list that lives on the home and lock screen.' },
  { keyword: 'journal app', category: 'Productivity', pitch: 'A private daily journal with prompts, photos and an end-to-end encrypted backup.' },
  { keyword: 'gratitude journal', category: 'Productivity', pitch: 'Three-things-a-day gratitude journal with gentle reminders and mood trends.' },
  { keyword: 'countdown widget', category: 'Productivity', pitch: 'Beautiful countdown widgets for trips, birthdays and deadlines.' },
  { keyword: 'flashcards', category: 'Education', pitch: 'Spaced-repetition flashcards that turn photos and PDFs into cards with AI.' },
  // Health
  { keyword: 'water reminder', category: 'Health', pitch: 'A hydration tracker with smart reminders based on activity and weather.' },
  { keyword: 'intermittent fasting', category: 'Health', pitch: 'A fasting timer with clear phases, streaks and Health app sync.' },
  { keyword: 'sleep sounds', category: 'Health', pitch: 'A sleep sound mixer with offline sounds and a gentle wake-up alarm.' },
  { keyword: 'meditation timer', category: 'Health', pitch: 'A no-subscription meditation timer with interval bells and session history.' },
  { keyword: 'mood tracker', category: 'Health', pitch: 'A 10-second mood check-in with patterns linked to sleep, exercise and weather.' },
  { keyword: 'medication reminder', category: 'Health', pitch: 'Pill reminders with refill alerts and a shareable log for caregivers.' },
  { keyword: 'workout log', category: 'Health', pitch: 'A fast gym logbook with templates, rest timers and progress charts.' },
  { keyword: 'step counter', category: 'Health', pitch: 'A step counter with daily goals, streaks and challenges with friends.' },
  { keyword: 'baby tracker', category: 'Health', pitch: 'Feeding, sleep and diaper logging for new parents, shareable between partners.' },
  { keyword: 'posture', category: 'Health', pitch: 'Posture reminders and quick desk stretches for people who sit all day.' },
  { keyword: 'calorie counter', category: 'Health', pitch: 'Photo-based calorie logging with a simple daily budget.' },
  // Finance
  { keyword: 'subscription tracker', category: 'Finance', pitch: 'Track every subscription, see the monthly total and get reminded before renewals.' },
  { keyword: 'budget planner', category: 'Finance', pitch: 'Envelope-style budgeting without bank linking — fast manual entry.' },
  { keyword: 'split bills', category: 'Finance', pitch: 'Split group expenses for trips and roommates, settle up in one tap.' },
  { keyword: 'receipt scanner', category: 'Finance', pitch: 'Scan receipts, auto-extract totals and export expense reports.' },
  { keyword: 'invoice maker', category: 'Finance', pitch: 'Create and send professional invoices from your phone in under a minute.' },
  { keyword: 'savings goal', category: 'Finance', pitch: 'Visual savings goals with round-up challenges and milestones.' },
  { keyword: 'debt payoff', category: 'Finance', pitch: 'Snowball/avalanche debt payoff planner with a debt-free date.' },
  // Education
  { keyword: 'vocabulary builder', category: 'Education', pitch: 'Learn 5 new words a day with widgets and spaced repetition.' },
  { keyword: 'kids math', category: 'Education', pitch: 'Playful math practice for kids 5–9 with parent progress reports.' },
  { keyword: 'typing practice', category: 'Education', pitch: 'Typing lessons and speed tests for students, with daily goals.' },
  { keyword: 'learn to code', category: 'Education', pitch: 'Bite-sized coding lessons with an in-app editor for beginners.' },
  // Lifestyle
  { keyword: 'meal planner', category: 'Lifestyle', pitch: 'Weekly meal plans that turn into a shared grocery list automatically.' },
  { keyword: 'grocery list', category: 'Lifestyle', pitch: 'A shared grocery list that sorts items by store aisle.' },
  { keyword: 'recipe organizer', category: 'Lifestyle', pitch: 'Save recipes from any website, scale servings and cook step by step.' },
  { keyword: 'plant care', category: 'Lifestyle', pitch: 'Plant watering reminders with photo plant ID and care tips.' },
  { keyword: 'chore chart', category: 'Lifestyle', pitch: 'A family chore chart with rewards kids actually like.' },
  { keyword: 'packing list', category: 'Lifestyle', pitch: 'Smart packing lists based on destination, weather and trip length.' },
  { keyword: 'car maintenance', category: 'Lifestyle', pitch: 'Car service log with mileage-based reminders and fuel costs.' },
  { keyword: 'pet care', category: 'Lifestyle', pitch: 'Pet health log for vet visits, vaccines, meds and walks.' },
  { keyword: 'couples app', category: 'Lifestyle', pitch: 'A private space for couples: shared countdowns, lists and memories.' },
  { keyword: 'wedding planner', category: 'Lifestyle', pitch: 'Wedding checklist, budget and guest list in one calm app.' },
  // Utilities
  { keyword: 'qr code generator', category: 'Utilities', pitch: 'Create branded QR codes for Wi-Fi, menus and links, with scan history.' },
  { keyword: 'pdf signer', category: 'Utilities', pitch: 'Sign and fill PDFs on the phone, share instantly.' },
  { keyword: 'voice recorder', category: 'Utilities', pitch: 'A voice recorder with automatic transcription and searchable notes.' },
  { keyword: 'unit converter', category: 'Utilities', pitch: 'A fast, ad-light unit and currency converter with favourites.' },
  { keyword: 'home inventory', category: 'Utilities', pitch: 'Catalogue what you own for insurance, moving and warranty reminders.' },
  { keyword: 'parking reminder', category: 'Utilities', pitch: 'Remember where you parked and when the meter runs out.' },
  // Photo & Video
  { keyword: 'photo collage', category: 'Photo & Video', pitch: 'Collage layouts and templates for stories and posts.' },
  { keyword: 'background remover', category: 'Photo & Video', pitch: 'Remove backgrounds on-device and export product shots for shops.' },
  { keyword: 'ai headshot', category: 'Photo & Video', pitch: 'Professional AI headshots from a few selfies, for LinkedIn and CVs.' },
  { keyword: 'video to gif', category: 'Photo & Video', pitch: 'Turn videos and live photos into GIFs and stickers.' },
];

/** Normalized facts about one app in a niche's top results. */
export interface NicheApp {
  id: string;
  name: string;
  developer: string | null;
  icon: string | null;
  rating: number | null;
  ratingCount: number;
  /** ISO date or null */
  released: string | null;
  updated: string | null;
  installs?: number | null;
}

export interface IdeaMetrics {
  medianRatings: number;
  avgRating: number | null;
  /** top apps released within the last 18 months */
  newEntrants: number;
  /** top apps not updated for 12+ months */
  stale: number;
  sample: number;
}

export interface IdeaScore {
  score: number;
  metrics: IdeaMetrics;
  reasons: string[];
}

const MONTH = 30.44 * 24 * 3600 * 1000;

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : Math.round((s[mid - 1]! + s[mid]!) / 2);
}

const fmt = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n));

/**
 * Opportunity score 0–100 (higher = better chance for a new app):
 *  35  demand        — median rating count of the top apps (log scale; 50K+ = full marks)
 *  25  new entrants  — top apps launched in the last 18 months (newcomers can still rank)
 *  20  quality gap   — average rating below 4.7 (users are not fully happy)
 *  20  neglect       — top apps without an update for 12+ months
 * Little demand caps the score: median < 300 ratings → 30, < 1,000 → 41.
 */
export function scoreNiche(apps: readonly NicheApp[], now: Date = new Date()): IdeaScore {
  const top = apps.slice(0, IDEA_SCORE_APPS);
  const t = now.getTime();
  const ratings = top.map((a) => a.ratingCount);
  // Apps without any ratings report 0★ — ignore them for the average.
  const rated = top.filter((a) => a.rating !== null && a.rating > 0 && a.ratingCount > 0);
  const avgRating = rated.length ? rated.reduce((s, a) => s + a.rating!, 0) / rated.length : null;
  const age = (d: string | null) => (d ? (t - new Date(d).getTime()) / MONTH : null);
  const newEntrants = top.filter((a) => {
    const m = age(a.released);
    return m !== null && m <= 18;
  }).length;
  const stale = top.filter((a) => {
    const m = age(a.updated);
    return m !== null && m >= 12;
  }).length;
  const med = median(ratings);
  const n = Math.max(top.length, 1);

  const demand = Math.min(1, Math.log10(Math.max(med, 1)) / Math.log10(50_000));
  const fresh = newEntrants / n;
  const gap = avgRating === null ? 0.5 : Math.min(1, Math.max(0, (4.7 - avgRating) / 0.7));
  const neglect = stale / n;
  let score = Math.round(35 * demand + 25 * fresh + 20 * gap + 20 * neglect);
  // Small niches can be worth it, but never rank as Hot/Promising.
  if (med < 300) score = Math.min(score, 30);
  else if (med < 1_000) score = Math.min(score, 41);

  const reasons: string[] = [];
  reasons.push(
    med >= 10_000
      ? `Strong demand: top apps have ~${fmt(med)} ratings each`
      : med >= 1_000
        ? `Proven demand: top apps have ~${fmt(med)} ratings each`
        : `Small niche: top apps have only ~${fmt(med)} ratings`,
  );
  if (newEntrants > 0) reasons.push(`${newEntrants}/${n} top apps launched in the last 18 months — newcomers can rank`);
  else reasons.push('No newcomers in the top results — incumbents are entrenched');
  if (avgRating !== null) {
    reasons.push(
      avgRating < 4.2
        ? `Users are unhappy: average rating ${avgRating.toFixed(1)}★`
        : avgRating < 4.6
          ? `Room to do better: average rating ${avgRating.toFixed(1)}★`
          : `Competitors are well rated (${avgRating.toFixed(1)}★)`,
    );
  }
  if (stale > 0) reasons.push(`${stale}/${n} top apps haven't been updated in a year`);

  return {
    score,
    metrics: { medianRatings: med, avgRating: avgRating === null ? null : Math.round(avgRating * 100) / 100, newEntrants, stale, sample: top.length },
    reasons,
  };
}

/**
 * Labels calibrated on real data (Dec 2026, US, 102 niches): median 37,
 * top quartile 41+, top decile ~47+. Mature markets rarely score above 55.
 */
/** The four weighted parts of the score, for the idea detail page. */
export function scoreParts(m: Pick<IdeaMetrics, 'medianRatings' | 'avgRating' | 'newEntrants' | 'stale' | 'sample'>) {
  const n = Math.max(m.sample, 1);
  return [
    { key: 'demand', label: 'Demand', max: 35, value: Math.round(35 * Math.min(1, Math.log10(Math.max(m.medianRatings, 1)) / Math.log10(50_000))) },
    { key: 'newcomers', label: 'Newcomers', max: 25, value: Math.round((25 * m.newEntrants) / n) },
    {
      key: 'quality',
      label: 'Quality gap',
      max: 20,
      value: Math.round(20 * (m.avgRating === null ? 0.5 : Math.min(1, Math.max(0, (4.7 - m.avgRating) / 0.7)))),
    },
    { key: 'neglect', label: 'Neglect', max: 20, value: Math.round((20 * m.stale) / n) },
  ];
}

export function ideaLabel(score: number): { label: string; tone: 'hot' | 'good' | 'fair' | 'hard' } {
  if (score >= 47) return { label: 'Hot', tone: 'hot' };
  if (score >= 42) return { label: 'Promising', tone: 'good' };
  if (score >= 36) return { label: 'Possible', tone: 'fair' };
  return { label: 'Crowded', tone: 'hard' };
}
