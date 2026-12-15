// Plan limits — the ONLY place limits are defined. Web (server actions) and
// worker (which tracks at most N oldest items per plan) both read from here.

export type PlanId = 'free' | 'pro' | 'vip';

/**
 * Public beta: everyone is on the free plan with generous limits and all
 * payment UI is hidden. Set to false to switch billing back on.
 */
export const BETA = true;

export interface Plan {
  id: PlanId;
  name: string;
  /** Total tracked keywords across all apps of a user */
  maxKeywords: number;
  /** Main apps (not counting competitors) */
  maxApps: number;
  /** Competitors attached to one main app */
  maxCompetitorsPerApp: number;
  priceMonthlyUsd: number;
  features: string[];
}

// KEEP IN SYNC with public.plan_limits() in supabase/migrations/0013_vip_plan.sql —
// the database enforces these limits too.
export const PLANS: Record<PlanId, Plan> = {
  free: BETA
    ? {
        id: 'free',
        name: 'Free beta',
        maxKeywords: 50,
        maxApps: 15,
        maxCompetitorsPerApp: 5,
        priceMonthlyUsd: 0,
        features: [
          '50 tracked keywords',
          '15 apps (App Store or Google Play)',
          '5 competitors per app',
          'Daily rank checks in 48 countries',
          'Email alerts',
          '90-day history charts',
        ],
      }
    : {
        id: 'free',
        name: 'Free',
        maxKeywords: 10,
        maxApps: 1,
        maxCompetitorsPerApp: 2,
        priceMonthlyUsd: 0,
        features: ['10 tracked keywords', '1 app', '2 competitors', 'Daily rank checks', 'Email alerts'],
      },
  pro: {
    id: 'pro',
    name: 'Pro',
    maxKeywords: 200,
    maxApps: 10,
    maxCompetitorsPerApp: 5,
    priceMonthlyUsd: 9,
    features: [
      '200 tracked keywords',
      '10 apps',
      '5 competitors per app',
      'Daily rank checks',
      'Email alerts',
      '90-day history charts',
    ],
  },
  // Granted by hand (profiles.plan = 'vip'), never sold: not shown on the pricing page.
  vip: {
    id: 'vip',
    name: 'VIP',
    maxKeywords: 1000,
    maxApps: 100,
    maxCompetitorsPerApp: 5,
    priceMonthlyUsd: 0,
    features: ['1000 tracked keywords', '100 apps', '5 competitors per app', 'Daily rank checks', 'Email alerts', '90-day history charts'],
  },
};

export function isPlanId(value: unknown): value is PlanId {
  return value === 'free' || value === 'pro' || value === 'vip';
}

/** Unknown / missing plan values fall back to the free plan. */
export function getPlan(plan: string | null | undefined): Plan {
  return isPlanId(plan) ? PLANS[plan] : PLANS.free;
}

/** Show "Upgrade" prompts only when billing is on and the user is on free. */
export function canUpgrade(plan: Plan): boolean {
  return !BETA && plan.id === 'free';
}
