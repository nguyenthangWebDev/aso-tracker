// Lemon Squeezy webhook helpers. Uses Web Crypto (crypto.subtle) — works on
// Cloudflare Workers and Node 20+. Pure functions, covered by tests.

import type { PlanValue, ProfileRow } from '@aso/shared';

const encoder = new TextEncoder();

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Constant-time comparison of two strings. */
export function timingSafeEqual(a: string, b: string): boolean {
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export async function hmacSha256Hex(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  return toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(body)));
}

/** X-Signature = hex HMAC-SHA256 of the RAW body with the webhook secret. */
export async function verifySignature(rawBody: string, signature: string | null, secret: string): Promise<boolean> {
  if (!signature || !secret) return false;
  const expected = await hmacSha256Hex(secret, rawBody);
  return timingSafeEqual(expected, signature.trim().toLowerCase());
}

export const HANDLED_EVENTS = new Set([
  'subscription_created',
  'subscription_updated',
  'subscription_resumed',
  'subscription_cancelled',
  'subscription_expired',
]);

/**
 * active / on_trial / past_due → pro
 * cancelled → pro until ends_at (grace period), then free
 * expired / unpaid / paused / anything else → free
 */
export function planFromStatus(status: string, endsAt: string | null, now: Date = new Date()): PlanValue {
  if (status === 'active' || status === 'on_trial' || status === 'past_due') return 'pro';
  if (status === 'cancelled') {
    if (!endsAt) return 'pro';
    return new Date(endsAt).getTime() > now.getTime() ? 'pro' : 'free';
  }
  return 'free';
}

export type ProfileUpdate = Pick<
  ProfileRow,
  | 'plan'
  | 'ls_customer_id'
  | 'ls_subscription_id'
  | 'ls_subscription_status'
  | 'ls_customer_portal_url'
  | 'plan_renews_at'
  | 'plan_ends_at'
>;

export type WebhookResult =
  | { kind: 'update'; event: string; userId: string | null; subscriptionId: string; update: ProfileUpdate }
  | { kind: 'ignore'; reason: string };

const str = (v: unknown): string | null => (typeof v === 'string' && v ? v : typeof v === 'number' ? String(v) : null);

/** Turn a webhook payload into the profile update to apply (no I/O). */
export function interpretWebhook(payload: unknown, now: Date = new Date()): WebhookResult {
  if (typeof payload !== 'object' || payload === null) return { kind: 'ignore', reason: 'invalid payload' };
  const p = payload as {
    meta?: { event_name?: unknown; custom_data?: { user_id?: unknown } | null };
    data?: { id?: unknown; type?: unknown; attributes?: Record<string, unknown> };
  };
  const event = str(p.meta?.event_name);
  if (!event) return { kind: 'ignore', reason: 'missing event_name' };
  if (!HANDLED_EVENTS.has(event)) return { kind: 'ignore', reason: `unhandled event ${event}` };

  const attrs = p.data?.attributes;
  const subscriptionId = str(p.data?.id);
  if (!attrs || !subscriptionId) return { kind: 'ignore', reason: 'missing subscription data' };

  const status = str(attrs.status) ?? 'unknown';
  const endsAt = str(attrs.ends_at);
  const urls = attrs.urls as { customer_portal?: unknown } | undefined;

  return {
    kind: 'update',
    event,
    userId: str(p.meta?.custom_data?.user_id),
    subscriptionId,
    update: {
      plan: planFromStatus(status, endsAt, now),
      ls_customer_id: str(attrs.customer_id),
      ls_subscription_id: subscriptionId,
      ls_subscription_status: status,
      ls_customer_portal_url: str(urls?.customer_portal),
      plan_renews_at: str(attrs.renews_at),
      plan_ends_at: endsAt,
    },
  };
}

/** Checkout link with the user id attached so the webhook can find the user. */
export function checkoutUrl(base: string, userId: string, email: string | null): string {
  const url = new URL(base);
  url.searchParams.set('checkout[custom][user_id]', userId);
  if (email) url.searchParams.set('checkout[email]', email);
  return url.toString();
}
