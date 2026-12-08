import Link from 'next/link';
import type { Metadata } from 'next';
import { BETA, PLANS } from '@aso/shared';
import { requireUserWithPlan } from '@/lib/auth';
import { checkoutUrl } from '@/lib/lemonsqueezy';
import { AppShell } from '@/components/app-shell';
import { IconCheck, IconExternal } from '@/components/icons';

export const metadata: Metadata = { title: 'Billing' };

const fmt = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }) : null;

export default async function BillingPage() {
  const { supabase, user, profile, plan } = await requireUserWithPlan();
  const base = process.env.NEXT_PUBLIC_LS_CHECKOUT_URL;
  const checkout = base ? checkoutUrl(base, user.id, profile?.email ?? user.email ?? null) : null;
  const status = profile?.ls_subscription_status;
  const renews = fmt(profile?.plan_renews_at);
  const ends = fmt(profile?.plan_ends_at);
  const pro = PLANS.pro;

  return (
    <AppShell supabase={supabase} email={user.email ?? ''} planName={plan.name} active="billing">
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <div className="max-w-3xl">
        <h1 className="text-2xl font-semibold">Billing</h1>

        <section className="card mt-6 p-6">
          <p className="text-sm text-muted">Current plan</p>
          <p className="mt-1 text-2xl font-semibold">{plan.name}</p>
          {plan.id === 'pro' && (
            <p className="mt-2 text-sm text-muted">
              {status === 'cancelled' && ends
                ? `Cancelled — Pro features stay active until ${ends}.`
                : status === 'past_due'
                  ? 'Payment failed — please update your card to keep Pro.'
                  : renews
                    ? `Renews on ${renews}.`
                    : null}
            </p>
          )}
          <ul className="mt-4 grid gap-1 text-sm text-muted sm:grid-cols-3">
            <li>{plan.maxKeywords} keywords</li>
            <li>{plan.maxApps} app{plan.maxApps === 1 ? '' : 's'}</li>
            <li>{plan.maxCompetitorsPerApp} competitors / app</li>
          </ul>
          {plan.id === 'pro' && (
            <a
              href={profile?.ls_customer_portal_url ?? 'https://app.lemonsqueezy.com/my-orders'}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost mt-6"
            >
              Manage subscription <IconExternal />
            </a>
          )}
        </section>

        {BETA && plan.id === 'free' && (
          <section className="card mt-6 border-accent p-6">
            <h2 className="text-lg font-semibold">Free during the public beta</h2>
            <p className="mt-2 text-sm text-muted">
              Everything is free while we&apos;re in beta — no card needed. We&apos;ll email you well before any paid plans start,
              and early users will keep a discount.
            </p>
          </section>
        )}

        {!BETA && plan.id === 'free' && (
          <section className="card mt-6 border-accent p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">Upgrade to {pro.name}</h2>
              <p>
                <span className="text-3xl font-semibold">${pro.priceMonthlyUsd}</span>
                <span className="text-muted"> / month</span>
              </p>
            </div>
            <ul className="mt-4 space-y-1.5 text-sm text-muted">
              {pro.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <IconCheck className="mt-0.5 shrink-0 text-up" /> {f}
                </li>
              ))}
            </ul>
            {checkout ? (
              <a href={checkout} className="btn-primary mt-6 w-full sm:w-auto">Upgrade to Pro</a>
            ) : (
              <p className="mt-6 text-sm text-down">Checkout is not configured yet (NEXT_PUBLIC_LS_CHECKOUT_URL).</p>
            )}
            <p className="mt-3 text-xs text-faint">
              Payments are processed by Lemon Squeezy, our merchant of record. We never see or store your card details. Your plan
              updates automatically a few seconds after checkout — refresh this page if it hasn&apos;t.
            </p>
          </section>
        )}

        <p className="mt-8 text-sm text-muted">
          If you downgrade, nothing is deleted — only your oldest items within the Free limits keep being checked.{' '}
          <Link href="/terms" className="underline underline-offset-2">Terms</Link>
        </p>
        </div>
      </main>
    </AppShell>
  );
}
