import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { interpretWebhook, verifySignature } from '@/lib/lemonsqueezy';

// Lemon Squeezy → subscription events → profiles.plan
export async function POST(req: Request) {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
  if (!secret) {
    console.error('LEMONSQUEEZY_WEBHOOK_SECRET is not set');
    return NextResponse.json({ error: 'not configured' }, { status: 500 });
  }

  // Read the RAW body before parsing: the signature is computed over it.
  const raw = await req.text();
  if (!(await verifySignature(raw, req.headers.get('x-signature'), secret))) {
    return NextResponse.json({ error: 'invalid signature' }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'invalid json' }, { status: 400 });
  }

  const result = interpretWebhook(payload);
  if (result.kind === 'ignore') return NextResponse.json({ ok: true, ignored: result.reason });

  // A malformed user id would make the UPDATE fail → 500 → endless LS retries.
  if (result.userId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(result.userId)) {
    return NextResponse.json({ ok: true, ignored: 'invalid user id' });
  }

  const db = createAdminClient();

  // Only a new or currently active subscription may replace the one on file.
  // Any other event (late update, cancel, expiry of an OLD subscription) only
  // applies when it is for the stored subscription — checked atomically in the
  // UPDATE's filter, so a superseded subscription can never downgrade the user.
  const status = result.update.ls_subscription_status ?? '';
  const mayReplace = result.event === 'subscription_created' || status === 'active' || status === 'on_trial';

  let query = db.from('profiles').update(result.update);
  if (result.userId) {
    query = query.eq('id', result.userId);
    if (!mayReplace) query = query.or(`ls_subscription_id.is.null,ls_subscription_id.eq.${result.subscriptionId.replace(/[^\w-]/g, '')}`);
  } else {
    // Fallback: no custom data → match the subscription we stored earlier.
    query = query.eq('ls_subscription_id', result.subscriptionId);
  }
  const { data, error } = await query.select('id');
  if (error) {
    console.error('webhook: profile update failed', error.message);
    // 500 → Lemon Squeezy retries later.
    return NextResponse.json({ error: 'db error' }, { status: 500 });
  }
  if (!data || data.length === 0) {
    console.warn(`webhook: no profile matched (${result.event}, subscription ${result.subscriptionId})`);
  }
  return NextResponse.json({ ok: true, event: result.event, plan: result.update.plan });
}
