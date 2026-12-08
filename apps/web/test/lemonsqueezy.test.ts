import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { checkoutUrl, interpretWebhook, planFromStatus, timingSafeEqual, verifySignature } from '../src/lib/lemonsqueezy';
import { safeNextPath } from '../src/lib/redirect';
import { dayRange, rankDelta } from '../src/lib/format';

const SECRET = 'whsec_test_123';
const sign = (body: string, secret = SECRET) => createHmac('sha256', secret).update(body).digest('hex');

const payload = (event: string, status: string, extra: Record<string, unknown> = {}) => ({
  meta: { event_name: event, custom_data: { user_id: '11111111-1111-1111-1111-111111111111' } },
  data: {
    type: 'subscriptions',
    id: '9876',
    attributes: {
      status,
      customer_id: 555,
      renews_at: '2027-01-07T00:00:00.000000Z',
      ends_at: null,
      urls: { customer_portal: 'https://store.lemonsqueezy.com/billing?x=1' },
      ...extra,
    },
  },
});

describe('verifySignature', () => {
  const body = JSON.stringify(payload('subscription_created', 'active'));

  it('accepts a correct signature (matches node:crypto HMAC)', async () => {
    expect(await verifySignature(body, sign(body), SECRET)).toBe(true);
    expect(await verifySignature(body, sign(body).toUpperCase(), SECRET)).toBe(true);
  });

  it('rejects wrong secret, tampered body, missing signature', async () => {
    expect(await verifySignature(body, sign(body, 'other'), SECRET)).toBe(false);
    expect(await verifySignature(body + ' ', sign(body), SECRET)).toBe(false);
    expect(await verifySignature(body, null, SECRET)).toBe(false);
    expect(await verifySignature(body, '', SECRET)).toBe(false);
    expect(await verifySignature(body, sign(body), '')).toBe(false);
  });

  it('timingSafeEqual', () => {
    expect(timingSafeEqual('abc', 'abc')).toBe(true);
    expect(timingSafeEqual('abc', 'abd')).toBe(false);
    expect(timingSafeEqual('abc', 'abcd')).toBe(false);
  });
});

describe('planFromStatus', () => {
  const now = new Date('2026-12-07T00:00:00Z');
  it.each([
    ['active', null, 'pro'],
    ['on_trial', null, 'pro'],
    ['past_due', null, 'pro'],
    ['cancelled', '2026-12-20T00:00:00Z', 'pro'],
    ['cancelled', '2026-12-01T00:00:00Z', 'free'],
    ['expired', null, 'free'],
    ['unpaid', null, 'free'],
    ['paused', null, 'free'],
  ] as const)('%s (ends %s) → %s', (status, endsAt, plan) => {
    expect(planFromStatus(status, endsAt, now)).toBe(plan);
  });
});

describe('interpretWebhook', () => {
  it('maps a subscription event to a profile update', () => {
    const r = interpretWebhook(payload('subscription_created', 'active'));
    expect(r).toEqual({
      kind: 'update',
      event: 'subscription_created',
      userId: '11111111-1111-1111-1111-111111111111',
      subscriptionId: '9876',
      update: {
        plan: 'pro',
        ls_customer_id: '555',
        ls_subscription_id: '9876',
        ls_subscription_status: 'active',
        ls_customer_portal_url: 'https://store.lemonsqueezy.com/billing?x=1',
        plan_renews_at: '2027-01-07T00:00:00.000000Z',
        plan_ends_at: null,
      },
    });
  });

  it('expired → free', () => {
    const r = interpretWebhook(payload('subscription_expired', 'expired', { ends_at: '2026-01-01T00:00:00Z' }));
    expect(r.kind === 'update' && r.update.plan).toBe('free');
  });

  it('ignores other events and junk', () => {
    expect(interpretWebhook(payload('order_created', 'paid')).kind).toBe('ignore');
    expect(interpretWebhook(null).kind).toBe('ignore');
    expect(interpretWebhook({ meta: { event_name: 'subscription_updated' } }).kind).toBe('ignore');
  });

  it('works without custom data (userId null)', () => {
    const p = payload('subscription_updated', 'active');
    p.meta.custom_data = null as unknown as { user_id: string };
    const r = interpretWebhook(p);
    expect(r.kind === 'update' && r.userId).toBeNull();
  });
});

describe('checkoutUrl', () => {
  it('adds user id and email', () => {
    const u = new URL(checkoutUrl('https://s.lemonsqueezy.com/buy/abc', 'uid-1', 'a@b.co'));
    expect(u.searchParams.get('checkout[custom][user_id]')).toBe('uid-1');
    expect(u.searchParams.get('checkout[email]')).toBe('a@b.co');
  });
});

describe('helpers', () => {
  it('safeNextPath blocks open redirects', () => {
    expect(safeNextPath('/apps/1')).toBe('/apps/1');
    expect(safeNextPath('//evil.com')).toBe('/dashboard');
    expect(safeNextPath('https://evil.com')).toBe('/dashboard');
    expect(safeNextPath('/\\evil.com')).toBe('/dashboard');
    expect(safeNextPath(null)).toBe('/dashboard');
    // control characters are stripped by URL parsers → would become //evil.com
    for (const bad of ['/\t/evil.com', '/\n/evil.com', '/\r/evil.com', '/%09/evil.com'.replace('%09', '\t'), '/\\evil.com', '/\x00x', '/..//evil.com', '/.//evil.com', decodeURIComponent('/%2e%2e//evil.com'), '/a/../..//evil.com']) {
      const out = safeNextPath(bad);
      expect(new URL(out, 'https://site.test').origin).toBe('https://site.test');
    }
    expect(safeNextPath('/apps/1?k=2#chart')).toBe('/apps/1?k=2#chart');
  });

  it('rankDelta', () => {
    expect(rankDelta(10, 4, true)).toEqual({ kind: 'up', amount: 6 });
    expect(rankDelta(4, 10, true)).toEqual({ kind: 'down', amount: 6 });
    expect(rankDelta(null, 4, true)).toEqual({ kind: 'new' });
    expect(rankDelta(4, null, true)).toEqual({ kind: 'lost' });
    expect(rankDelta(4, 4, true)).toEqual({ kind: 'same' });
    expect(rankDelta(undefined, 4, false)).toEqual({ kind: 'none' });
  });

  it('dayRange is inclusive', () => {
    expect(dayRange('2026-02-27', '2026-03-01')).toEqual(['2026-02-27', '2026-02-28', '2026-03-01']);
  });
});
