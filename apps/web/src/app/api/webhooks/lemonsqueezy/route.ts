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

  const db = createAdminClient();

  // An event for a different subscription than the one on file (e.g. an old,
  // cancelled one expiring) must not downgrade a user with a newer active plan.
  if (result.userId && result.update.plan === 'free') {
    const { data: current } = await db
      .from('profiles')
      .select('ls_subscription_id, plan')
      .eq('id', result.userId)
      .maybeSingle();
    if (current?.plan === 'pro' && current.ls_subscription_id && current.ls_subscription_id !== result.subscriptionId) {
      return NextResponse.json({ ok: true, ignored: 'event for a superseded subscription' });
    }
  }

  let query = db.from('profiles').update(result.update);
  if (result.userId) {
    query = query.eq('id', result.userId);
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
