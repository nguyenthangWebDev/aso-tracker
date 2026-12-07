import { describe, expect, it } from 'vitest';
import { buildAlertEmail, describeChange, detectChange, escapeHtml, latestByPair } from '../src/alerts';

describe('detectChange', () => {
  it.each([
    [20, 15, 'threshold', true],
    [15, 20, 'threshold', false],
    [12, 9, 'top10', true],
    [10, 11, 'top10', false],
    [null, 150, 'appeared', true],
    [42, null, 'disappeared', false],
  ] as const)('%s → %s = %s', (prev, curr, reason, improved) => {
    expect(detectChange(prev, curr)).toMatchObject({ reason, improved });
  });

  it.each([
    [20, 16],
    [16, 20],
    [5, 5],
    [null, null],
    [1, 4],
    [50, 54],
  ] as const)('%s → %s = no alert', (prev, curr) => {
    expect(detectChange(prev, curr)).toBeNull();
  });

  it('respects a custom threshold', () => {
    expect(detectChange(40, 37, 3)).toMatchObject({ delta: 3 });
  });
});

describe('latestByPair', () => {
  it('keeps the most recent row before today', () => {
    const m = latestByPair([
      { keyword_id: 'k', app_id: 'a', rank: 5, checked_on: '2026-01-01' },
      { keyword_id: 'k', app_id: 'a', rank: 7, checked_on: '2026-01-03' },
      { keyword_id: 'k', app_id: 'a', rank: 6, checked_on: '2026-01-02' },
    ]);
    expect(m.get('k:a')?.rank).toBe(7);
  });
});

describe('buildAlertEmail', () => {
  it('builds one email grouped by app, escaping user text', () => {
    const email = buildAlertEmail(
      [
        { appId: 'a1', appName: 'My <App>', platform: 'ios', term: 'photo editor', country: 'us', change: detectChange(20, 8)! },
        { appId: 'a1', appName: 'My <App>', platform: 'ios', term: 'collage', country: 'vn', change: detectChange(3, null)! },
      ],
      'https://example.com/',
      '2026-01-05',
    );
    expect(email.subject).toBe('Rank changes 2026-01-05: 1 up, 1 down');
    expect(email.html).toContain('My &lt;App&gt;');
    expect(email.html).not.toContain('My <App>');
    expect(email.html).toContain('https://example.com/apps/a1');
    expect(email.text).toContain('photo editor [US]: #20 → #8 ▲ 12 — entered top 10');
    expect(email.text).toContain('collage [VN]: #3 → unranked ▼ — dropped out of results');
  });

  it('describes changes', () => {
    expect(describeChange(detectChange(30, 22)!)).toBe('#30 → #22 ▲ 8');
    expect(describeChange(detectChange(null, 99)!)).toBe('unranked → #99 ▲ — now ranking');
    expect(escapeHtml(`"'&`)).toBe('&quot;&#39;&amp;');
  });
});
