import Link from 'next/link';
import type { Metadata } from 'next';
import { BETA, PLANS } from '@aso/shared';
import { requireUserWithPlan } from '@/lib/auth';
import { checkoutUrl } from '@/lib/lemonsqueezy';
import { AppShell } from '@/components/app-shell';
import { IconCheck, IconExternal } from '@/components/icons';
import { fmt } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { cookieLocale } from '@/i18n/server';
import { localTimestampDate, planLabel, plural } from '@/i18n/app-format';

export async function generateMetadata(): Promise<Metadata> {
  return { title: getMessages(await cookieLocale()).app.billing.metaTitle };
}

export default async function BillingPage() {
  const { supabase, user, profile, plan } = await requireUserWithPlan();
  const locale = await cookieLocale();
  const msgs = getMessages(locale).app;
  const t = msgs.billing;
  const planName = planLabel(plan, msgs.plans);
  const base = process.env.NEXT_PUBLIC_LS_CHECKOUT_URL;
  const checkout = base ? checkoutUrl(base, user.id, profile?.email ?? user.email ?? null) : null;
  const status = profile?.ls_subscription_status;
  const renews = localTimestampDate(locale, profile?.plan_renews_at);
  const ends = localTimestampDate(locale, profile?.plan_ends_at);
  const pro = PLANS.pro;
  // Bullets built from the plan numbers (PLANS.features is English-only).
  const proFeatures = [
    fmt(t.features.keywords, { n: pro.maxKeywords }),
    plural(locale, t.features.apps, pro.maxApps),
    fmt(t.features.competitors, { n: pro.maxCompetitorsPerApp }),
    t.features.daily,
    t.features.alerts,
    t.features.history,
  ];

  return (
    <AppShell supabase={supabase} email={user.email ?? ''} planName={planName} active="billing">
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <div className="max-w-3xl">
        <h1 className="text-2xl font-semibold">{t.title}</h1>

        <section className="card mt-6 p-6">
          <p className="text-sm text-muted">{t.currentPlan}</p>
          <p className="mt-1 text-2xl font-semibold">{planName}</p>
          {plan.id === 'pro' && (
            <p className="mt-2 text-sm text-muted">
              {status === 'cancelled' && ends
                ? fmt(t.cancelled, { date: ends })
                : status === 'past_due'
                  ? t.pastDue
                  : renews
                    ? fmt(t.renews, { date: renews })
                    : null}
            </p>
          )}
          <ul className="mt-4 grid gap-1 text-sm text-muted sm:grid-cols-3">
            <li>{fmt(t.keywords, { n: plan.maxKeywords })}</li>
            <li>{plural(locale, t.apps, plan.maxApps)}</li>
            <li>{fmt(t.competitorsPerApp, { n: plan.maxCompetitorsPerApp })}</li>
          </ul>
          {plan.id === 'pro' && (
            <a
              href={profile?.ls_customer_portal_url ?? 'https://app.lemonsqueezy.com/my-orders'}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost mt-6"
            >
              {t.manage} <IconExternal />
            </a>
          )}
        </section>

        {BETA && plan.id === 'free' && (
          <section className="card mt-6 border-accent p-6">
            <h2 className="text-lg font-semibold">{t.betaTitle}</h2>
            <p className="mt-2 text-sm text-muted">{t.betaBody}</p>
          </section>
        )}

        {!BETA && plan.id === 'free' && (
          <section className="card mt-6 border-accent p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">{fmt(t.upgradeTo, { plan: planLabel(pro, msgs.plans) })}</h2>
              <p>
                <span className="text-3xl font-semibold">${pro.priceMonthlyUsd}</span>
                <span className="text-muted">{t.perMonth}</span>
              </p>
            </div>
            <ul className="mt-4 space-y-1.5 text-sm text-muted">
              {proFeatures.map((f) => (
                <li key={f} className="flex gap-2">
                  <IconCheck className="mt-0.5 shrink-0 text-up" /> {f}
                </li>
              ))}
            </ul>
            {checkout ? (
              <a href={checkout} className="btn-primary mt-6 w-full sm:w-auto">{t.upgradeButton}</a>
            ) : (
              <p className="mt-6 text-sm text-down">{t.checkoutMissing}</p>
            )}
            <p className="mt-3 text-xs text-faint">{t.paymentsNote}</p>
          </section>
        )}

        <p className="mt-8 text-sm text-muted">
          {t.downgradeNote}{' '}
          <Link href="/terms" className="underline underline-offset-2">{t.terms}</Link>
        </p>
        </div>
      </main>
    </AppShell>
  );
}
