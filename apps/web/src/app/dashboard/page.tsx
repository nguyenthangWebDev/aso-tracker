import Link from 'next/link';
import type { Metadata } from 'next';
import { canUpgrade, countryFlag, fetchAllPages, type RankSummaryRow } from '@aso/shared';
import { requireUserWithPlan } from '@/lib/auth';
import { rankChange, rankStats } from '@/lib/rank-stats';
import { AppShell } from '@/components/app-shell';
import { AppIcon, PlatformBadge } from '@/components/app-icon';
import { ActionForm, SubmitButton } from '@/components/forms';
import { Delta, IconBell, IconPlus, IconTarget, IconTrend, IconTrophy } from '@/components/icons';
import { DialogButton } from '@/components/dialog';
import { Kpi } from '@/components/kpi';
import { UsageBar } from '@/components/usage-bar';
import { addApp, setAlerts } from './actions';
import { fmt } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { cookieLocale } from '@/i18n/server';
import { planLabel, plural } from '@/i18n/app-format';

export async function generateMetadata(): Promise<Metadata> {
  return { title: getMessages(await cookieLocale()).app.dashboard.metaTitle };
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  const { add } = await searchParams;
  const { supabase, user, profile, plan } = await requireUserWithPlan();
  const locale = await cookieLocale();
  const msgs = getMessages(locale);
  const t = msgs.app.dashboard;
  const planName = planLabel(plan, msgs.app.plans);
  const storeName = (p: 'ios' | 'android') => msgs.common.stores[p];

  const [appsRes, keywords] = await Promise.all([
    supabase
      .from('apps')
      .select('id, platform, store_id, country, name, icon_url, developer, parent_app_id, created_at')
      .order('created_at'),
    fetchAllPages((from, to) =>
      supabase.from('keywords').select('id, app_id, term, country').order('id').range(from, to),
    ),
  ]);
  if (appsRes.error) throw new Error(appsRes.error.message);
  const all = appsRes.data ?? [];
  const mains = all.filter((a) => a.parent_app_id === null);

  // Latest + previous rank for every keyword of every main app (main app rows only).
  const summaries = await Promise.all(
    mains.map((a) =>
      fetchAllPages<RankSummaryRow>((from, to) => supabase.rpc('rank_summary', { p_app_id: a.id }).range(from, to)).then(
        (rows) => rows.filter((r) => r.app_id === a.id),
      ),
    ),
  );
  const byApp = new Map(mains.map((a, i) => [a.id, summaries[i] ?? []]));
  const allMain = summaries.flat();
  const total = rankStats(allMain);

  const kwById = new Map(keywords.map((k) => [k.id, k]));
  const appById = new Map(mains.map((a) => [a.id, a]));
  const movers = allMain
    .filter((r) => r.prev_on && r.prev_rank !== r.latest_rank)
    .map((r) => {
      const app = appById.get(r.app_id)!;
      const outside = app.platform === 'ios' ? 201 : 251;
      return { r, app, kw: kwById.get(r.keyword_id), change: rankChange(r.prev_rank, r.latest_rank, outside) };
    })
    .filter((m) => m.kw)
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 6);

  const competitorCount = (id: string) => all.filter((a) => a.parent_app_id === id).length;
  const keywordCount = (id: string) => keywords.filter((k) => k.app_id === id).length;
  const firstName = (user.email ?? '').split('@')[0];

  const addAppForm = (
    <ActionForm action={addApp} upgradeLabel={msgs.app.forms.upgradeToPro} className="space-y-2">
      <label htmlFor="url" className="label" id="add-app">
        {t.addAnApp}
      </label>
      <input
        id="url"
        name="url"
        required
        defaultValue={typeof add === 'string' ? add.slice(0, 300) : undefined}
        placeholder={t.addAppPlaceholder}
        className="input min-h-12 text-base"
      />
      <p className="text-xs text-faint">{t.addAppExample}</p>
      <SubmitButton className="btn-primary min-h-11 w-full whitespace-nowrap" pendingText={t.adding}>
        {t.addApp}
      </SubmitButton>
    </ActionForm>
  );
  const atAppLimit = mains.length >= plan.maxApps;

  return (
    <AppShell supabase={supabase} email={user.email ?? ''} planName={planName} active="overview">
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-muted">{firstName ? fmt(t.welcomeName, { name: firstName }) : t.welcome}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{mains.length === 0 ? t.firstTitle : t.title}</h1>
          </div>
          {mains.length > 0 && !atAppLimit && (
            <DialogButton label={t.addApp} title={t.addAnApp} closeLabel={t.close} icon={<IconPlus />} className="btn-primary min-h-10" defaultOpen={Boolean(add)}>
              {addAppForm}
            </DialogButton>
          )}
        </header>

        {mains.length === 0 ? (
          <section className="card mt-6 grid gap-8 p-5 sm:p-8 lg:grid-cols-[1fr_1.1fr]" aria-labelledby="first-h">
            <div>
              <h2 id="first-h" className="section-title">{t.firstLead}</h2>
              <ol className="mt-5 space-y-4">
                {t.firstSteps.map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/20 text-sm font-semibold text-accent-text">{i + 1}</span>
                    <span className="pt-0.5 text-secondary">{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-sm text-muted">{t.firstNote}</p>
            </div>
            <div className="rounded-xl border border-border bg-bg/50 p-4 sm:p-5">{addAppForm}</div>
          </section>
        ) : (
          <>
        <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label={t.keyNumbers}>
          <Kpi label={t.trackedKeywords} value={keywords.length} hint={plural(locale, t.appsHint, mains.length)} icon={<IconTarget />} />
          <Kpi
            label={t.averageRank}
            value={total.avgRank === null ? '—' : Math.round(total.avgRank)}
            hint={plural(locale, t.rankingHint, total.ranked)}
            icon={<IconTrend />}
          />
          <Kpi label={t.inTop10} value={total.top10} hint={t.top10Hint} icon={<IconTrophy />} />
          <Kpi
            label={t.sinceLastCheck}
            value={
              <span className="flex items-center gap-3">
                <Delta up by={total.up} />
                <Delta up={false} by={total.down} />
              </span>
            }
            hint={t.movedHint}
          />
        </section>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-6">
            <section className="card p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{t.yourApps}</h2>
                <span className="text-xs text-faint">
                  {mains.length} / {plan.maxApps}
                </span>
              </div>
              {mains.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-border-strong p-8 text-center">
                  <p className="font-medium">{t.emptyTitle}</p>
                  <p className="mt-1 text-sm text-muted">{t.emptyBody}</p>
                </div>
              ) : (
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {mains.map((a) => {
                    const s = rankStats(byApp.get(a.id) ?? []);
                    const kw = keywordCount(a.id);
                    return (
                      <li key={a.id} className="min-w-0">
                        <Link
                          href={`/apps/${a.id}`}
                          aria-label={fmt(t.appCardLabel, { name: a.name ?? a.store_id, store: storeName(a.platform), keywords: kw, top10: s.top10 })}
                          className="lift group flex h-full flex-col rounded-xl border border-border bg-surface-2/40 p-4 hover:border-border-strong"
                        >
                          <div className="flex items-center gap-3">
                            <AppIcon src={a.icon_url} name={a.name ?? a.store_id} size={44} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium group-hover:text-accent-text">{a.name ?? a.store_id}</p>
                              <p className="truncate text-xs text-faint">
                                {a.developer ?? (a.name ? '' : t.fetchingDetails)}
                              </p>
                            </div>
                            <PlatformBadge platform={a.platform} />
                          </div>
                          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                            <div className="rounded-lg bg-bg/60 py-2">
                              <dt className="text-[11px] text-faint">{t.keywords}</dt>
                              <dd className="font-semibold tabular-nums">{kw}</dd>
                            </div>
                            <div className="rounded-lg bg-bg/60 py-2">
                              <dt className="text-[11px] text-faint">{t.top10}</dt>
                              <dd className="font-semibold tabular-nums">{s.top10}</dd>
                            </div>
                            <div className="rounded-lg bg-bg/60 py-2">
                              <dt className="text-[11px] text-faint">{t.avgRank}</dt>
                              <dd className="font-semibold tabular-nums">{s.avgRank === null ? '—' : Math.round(s.avgRank)}</dd>
                            </div>
                          </dl>
                          <p className="mt-3 flex items-center justify-between text-xs text-faint">
                            <span>
                              {plural(locale, t.competitors, competitorCount(a.id))} · {countryFlag(a.country)}
                            </span>
                            {(s.up > 0 || s.down > 0) && (
                              <span className="flex gap-2">
                                {s.up > 0 && <Delta up by={s.up} />}
                                {s.down > 0 && <Delta up={false} by={s.down} />}
                              </span>
                            )}
                          </p>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

            </section>

            <section className="card p-5">
              <h2 className="font-semibold">{t.biggestMoves}</h2>
              <p className="mt-1 text-xs text-faint">{t.biggestMovesHint}</p>
              {movers.length === 0 ? (
                <p className="mt-4 text-sm text-muted">{t.noMoves}</p>
              ) : (
                <ul className="mt-3 divide-y divide-border">
                  {movers.map(({ r, app, kw, change }) => (
                    <li key={`${r.keyword_id}:${r.app_id}`}>
                      <Link
                        href={`/apps/${app.id}?k=${r.keyword_id}#chart`}
                        aria-label={fmt(change > 0 ? t.moveLabelUp : t.moveLabelDown, {
                          term: kw!.term,
                          app: app.name ?? app.store_id,
                          store: storeName(app.platform),
                          country: kw!.country.toUpperCase(),
                          n: Math.abs(change),
                        })}
                        className="flex items-center gap-3 rounded-lg px-1 py-2.5 hover:bg-surface-2/50"
                      >
                        <AppIcon src={app.icon_url} name={app.name ?? app.store_id} size={28} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{kw!.term}</p>
                          <p className="truncate text-xs text-faint">
                            {app.name ?? app.store_id} · {storeName(app.platform)} ·{' '}
                            {kw!.country.toUpperCase()}
                          </p>
                        </div>
                        <span className="text-sm tabular-nums text-muted">
                          {r.latest_rank === null
                            ? fmt(t.was, { rank: r.prev_rank ?? '' })
                            : r.prev_rank === null
                              ? fmt(t.now, { rank: r.latest_rank })
                              : `#${r.prev_rank} → #${r.latest_rank}`}
                        </span>
                        <span className="w-24 text-right text-sm">
                          {r.latest_rank === null ? (
                            <span className="rounded bg-down/15 px-1.5 py-0.5 text-[11px] font-semibold text-down">{t.droppedOut}</span>
                          ) : r.prev_rank === null ? (
                            <span className="rounded bg-up/15 px-1.5 py-0.5 text-[11px] font-semibold text-up">{t.new}</span>
                          ) : (
                            <Delta up={change > 0} by={Math.abs(change)} />
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="space-y-4">
            <div className="card space-y-4 p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{planName}</h2>
                {canUpgrade(plan) && (
                  <Link href="/billing" className="text-sm text-accent-text hover:underline">
                    {t.upgrade}
                  </Link>
                )}
              </div>
              <UsageBar label={t.usageKeywords} used={keywords.length} max={plan.maxKeywords} />
              <UsageBar label={t.usageApps} used={mains.length} max={plan.maxApps} />
              <p className="text-xs text-faint">{fmt(t.competitorsPerApp, { n: plan.maxCompetitorsPerApp })}</p>
            </div>

            <ActionForm action={setAlerts} upgradeLabel={msgs.app.forms.upgradeToPro} className="card p-5" resetOnSuccess={false}>
              <h2 className="flex items-center gap-2 font-semibold">
                <IconBell className="text-faint" /> {t.emailAlerts}
              </h2>
              <p className="mt-1 text-sm text-muted">{t.alertsBody}</p>
              <label className="mt-4 flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  name="enabled"
                  defaultChecked={profile?.alerts_enabled ?? true}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#2563eb]"
                />
                <span className="min-w-0 break-words">{fmt(t.sendAlertsTo, { email: profile?.email ?? user.email ?? '' })}</span>
              </label>
              <SubmitButton className="btn-ghost mt-4 w-full" pendingText={msgs.app.forms.saving}>{t.save}</SubmitButton>
            </ActionForm>

            <p className="px-1 text-xs leading-relaxed text-faint">{t.iosNote}</p>
          </aside>
        </div>
          </>
        )}
      </main>
    </AppShell>
  );
}
