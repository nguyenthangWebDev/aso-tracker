import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLANS } from '../src/plans';

// The database enforces plan limits too (supabase/migrations/0004_plan_limits.sql).
// If this fails after changing plans.ts or BETA, add a migration updating public.plan_limits().
describe('plan limits stay in sync with the database', () => {
  it('matches public.plan_limits()', () => {
    const sql = readFileSync(new URL('../../../supabase/migrations/0004_plan_limits.sql', import.meta.url), 'utf8');
    const nums = (re: RegExp) => re.exec(sql)!.slice(1).map(Number);
    const [proKw, freeKw] = nums(/when p = 'pro' then (\d+) else (\d+) end,\s*case/);
    const [proApps, freeApps] = nums(/case when p = 'pro' then (\d+) else (\d+) end,\s*\d+;/);
    const [comps] = nums(/end,\s*(\d+);/);
    expect({ proKw, freeKw, proApps, freeApps }).toEqual({
      proKw: PLANS.pro.maxKeywords,
      freeKw: PLANS.free.maxKeywords,
      proApps: PLANS.pro.maxApps,
      freeApps: PLANS.free.maxApps,
    });
    expect(comps).toBe(PLANS.pro.maxCompetitorsPerApp);
    expect(comps).toBe(PLANS.free.maxCompetitorsPerApp);
  });
});
