import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLANS } from '../src/plans';

// The database enforces plan limits too (supabase/migrations/0004_plan_limits.sql).
// If this fails after changing plans.ts or BETA, add a migration updating public.plan_limits().
describe('plan limits stay in sync with the database', () => {
  it('matches public.plan_limits()', () => {
    const sql = readFileSync(new URL('../../../supabase/migrations/0013_vip_plan.sql', import.meta.url), 'utf8');
    const kw = /case p when 'vip' then (\d+) when 'pro' then (\d+) else (\d+) end,\s*case p when 'vip' then (\d+) when 'pro' then (\d+) else (\d+) end,\s*(\d+);/.exec(sql)!.slice(1).map(Number);
    const [vipKw, proKw, freeKw, vipApps, proApps, freeApps, comps] = kw;
    expect({ vipKw, proKw, freeKw, vipApps, proApps, freeApps }).toEqual({
      vipKw: PLANS.vip.maxKeywords,
      proKw: PLANS.pro.maxKeywords,
      freeKw: PLANS.free.maxKeywords,
      vipApps: PLANS.vip.maxApps,
      proApps: PLANS.pro.maxApps,
      freeApps: PLANS.free.maxApps,
    });
    for (const plan of Object.values(PLANS)) expect(comps).toBe(plan.maxCompetitorsPerApp);
  });
});
