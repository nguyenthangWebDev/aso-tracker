import { describe, expect, it } from 'vitest';
import { PLANS } from '@aso/shared';
import { applyPlanLimits, buildGroups, computeRankings, type AppLite, type KeywordLite, type ProfileLite } from '../src/tracking';

const t = (n: number) => `2026-01-${String(n).padStart(2, '0')}T00:00:00Z`;

function app(id: string, user: string, opts: Partial<AppLite> = {}): AppLite {
  return {
    id,
    user_id: user,
    platform: 'ios',
    store_id: `store-${id}`,
    country: 'us',
    name: id,
    developer: 'Dev',
    parent_app_id: null,
    created_at: t(1),
    ...opts,
  };
}

function kw(id: string, user: string, appId: string, term: string, country = 'us', day = 1): KeywordLite {
  return { id, user_id: user, app_id: appId, term, country, created_at: t(day) };
}

const profiles: ProfileLite[] = [
  { id: 'u1', email: 'a@x.com', plan: 'free', alerts_enabled: true },
  { id: 'u2', email: 'b@x.com', plan: 'pro', alerts_enabled: true },
];

describe('applyPlanLimits', () => {
  it('keeps only the oldest items allowed by the plan', () => {
    const free = PLANS.free;
    const apps: AppLite[] = [];
    for (let i = 0; i <= free.maxApps; i++) apps.push(app(`a${i}`, 'u1', { created_at: t(i + 1) })); // one too many
    for (let i = 0; i <= free.maxCompetitorsPerApp; i++)
      apps.push(app(`c${i}`, 'u1', { parent_app_id: 'a0', created_at: t(i + 1) })); // one too many
    const keywords = Array.from({ length: free.maxKeywords + 2 }, (_, i) => kw(`k${i}`, 'u1', 'a0', `term ${i}`, 'us', (i % 28) + 1));
    keywords.forEach((k, i) => (k.created_at = new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString()));
    keywords.push(kw('kx', 'u1', `a${free.maxApps}`, 'over-limit app'));

    const set = applyPlanLimits(profiles, apps, keywords);
    const expectedApps = [
      ...Array.from({ length: free.maxApps }, (_, i) => `a${i}`),
      ...Array.from({ length: free.maxCompetitorsPerApp }, (_, i) => `c${i}`),
    ];
    expect([...set.apps.keys()].sort()).toEqual(expectedApps.sort());
    expect(set.keywords.map((k) => k.id)).toEqual(Array.from({ length: free.maxKeywords }, (_, i) => `k${i}`));
    expect(set.skipped).toEqual({ apps: 1, competitors: 1, keywords: 3 });
  });

  it('users without a profile get free limits; pro gets more', () => {
    const ghostApps = Array.from({ length: PLANS.free.maxApps + 1 }, (_, i) => app(`z${i}`, 'ghost', { created_at: t(i + 1) }));
    const apps = [app('a1', 'u2'), app('a2', 'u2', { created_at: t(2) }), ...ghostApps];
    const set = applyPlanLimits(profiles, apps, []);
    expect(set.apps.has('a1') && set.apps.has('a2')).toBe(true);
    expect(ghostApps.filter((a) => set.apps.has(a.id))).toHaveLength(PLANS.free.maxApps);
    expect(set.apps.has(`z${PLANS.free.maxApps}`)).toBe(false);
  });

  it('ignores competitors on another platform or user', () => {
    const apps = [
      app('a1', 'u2'),
      app('c1', 'u2', { parent_app_id: 'a1', platform: 'android' }),
      app('c2', 'u1', { parent_app_id: 'a1' }),
    ];
    const set = applyPlanLimits(profiles, apps, []);
    expect(set.competitors.get('a1')).toEqual([]);
  });
});

describe('buildGroups', () => {
  it('merges the same (platform, term, country) across users into one group', () => {
    const apps = [
      app('a1', 'u1', { store_id: '111' }),
      app('c1', 'u1', { store_id: '222', parent_app_id: 'a1' }),
      app('b1', 'u2', { store_id: '333' }),
      app('d1', 'u2', { store_id: 'com.x', platform: 'android', created_at: t(2) }),
    ];
    const keywords = [
      kw('k1', 'u1', 'a1', 'photo editor'),
      kw('k2', 'u2', 'b1', 'photo editor'),
      kw('k3', 'u2', 'b1', 'photo editor', 'vn'),
      kw('k4', 'u2', 'd1', 'photo editor'),
    ];
    const groups = buildGroups(applyPlanLimits(profiles, apps, keywords));
    expect(groups.map((g) => g.key).sort()).toEqual(['android|us|photo editor', 'ios|us|photo editor', 'ios|vn|photo editor']);
    const us = groups.find((g) => g.key === 'ios|us|photo editor')!;
    expect(us.targets).toEqual([
      { keywordId: 'k1', appId: 'a1', storeId: '111', isMain: true },
      { keywordId: 'k1', appId: 'c1', storeId: '222', isMain: false },
      { keywordId: 'k2', appId: 'b1', storeId: '333', isMain: true },
    ]);
  });
});

describe('computeRankings', () => {
  it('gives 1-based position or null', () => {
    const rows = computeRankings(
      ['9', '111', '5', '111'],
      [
        { keywordId: 'k1', appId: 'a1', storeId: '111', isMain: true },
        { keywordId: 'k1', appId: 'c1', storeId: '222', isMain: false },
        { keywordId: 'k2', appId: 'b1', storeId: '9', isMain: true },
      ],
      '2026-01-05',
    );
    expect(rows).toEqual([
      { keyword_id: 'k1', app_id: 'a1', rank: 2, checked_on: '2026-01-05' },
      { keyword_id: 'k1', app_id: 'c1', rank: null, checked_on: '2026-01-05' },
      { keyword_id: 'k2', app_id: 'b1', rank: 1, checked_on: '2026-01-05' },
    ]);
  });
});
