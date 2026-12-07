// Plan limits — the ONLY place limits are defined. Web (server actions) and
// worker (which tracks at most N oldest items per plan) both read from here.

export type PlanId = 'free' | 'pro';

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

export const PLANS: Record<PlanId, Plan> = {
  free: {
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
};

export function isPlanId(value: unknown): value is PlanId {
  return value === 'free' || value === 'pro';
}

/** Unknown / missing plan values fall back to the free plan. */
export function getPlan(plan: string | null | undefined): Plan {
  return isPlanId(plan) ? PLANS[plan] : PLANS.free;
}
