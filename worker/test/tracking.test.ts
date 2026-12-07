import { describe, expect, it } from 'vitest';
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
    const apps = [
      app('a1', 'u1', { created_at: t(1) }),
      app('a2', 'u1', { created_at: t(2) }), // over free limit (1 app)
      app('c1', 'u1', { parent_app_id: 'a1', created_at: t(1) }),
      app('c2', 'u1', { parent_app_id: 'a1', created_at: t(2) }),
      app('c3', 'u1', { parent_app_id: 'a1', created_at: t(3) }), // over 2 competitors
    ];
    const keywords = Array.from({ length: 12 }, (_, i) => kw(`k${i}`, 'u1', 'a1', `term ${i}`, 'us', i + 1));
    keywords.push(kw('kx', 'u1', 'a2', 'other app'));

    const set = applyPlanLimits(profiles, apps, keywords);
    expect([...set.apps.keys()].sort()).toEqual(['a1', 'c1', 'c2']);
    expect(set.keywords.map((k) => k.id)).toEqual(['k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'k9']);
    expect(set.skipped).toEqual({ apps: 1, competitors: 1, keywords: 3 });
  });

  it('users without a profile get free limits; pro gets more', () => {
    const apps = [app('a1', 'u2'), app('a2', 'u2', { created_at: t(2) }), app('z1', 'ghost'), app('z2', 'ghost', { created_at: t(2) })];
    const set = applyPlanLimits(profiles, apps, []);
    expect([...set.apps.keys()].sort()).toEqual(['a1', 'a2', 'z1']);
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
