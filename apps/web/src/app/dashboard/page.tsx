import Link from 'next/link';
import type { Metadata } from 'next';
import { canUpgrade, countryFlag, fetchAllPages, type RankSummaryRow } from '@aso/shared';
import { requireUserWithPlan } from '@/lib/auth';
import { rankChange, rankStats } from '@/lib/rank-stats';
import { AppShell } from '@/components/app-shell';
import { AppIcon, PlatformBadge } from '@/components/app-icon';
import { ActionForm, SubmitButton } from '@/components/forms';
import { Delta, IconBell, IconTarget, IconTrend, IconTrophy } from '@/components/icons';
import { Kpi } from '@/components/kpi';
import { UsageBar } from '@/components/usage-bar';
import { addApp, setAlerts } from './actions';

export const metadata: Metadata = { title: 'Overview' };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  const { add } = await searchParams;
  const { supabase, user, profile, plan } = await requireUserWithPlan();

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

  return (
    <AppShell supabase={supabase} email={user.email ?? ''} planName={plan.name} active="overview">
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-muted">Welcome back{firstName ? `, ${firstName}` : ''}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Overview</h1>
          </div>
          <p className="text-xs text-faint">Ranks refresh daily around 01:00 UTC</p>
        </header>

        <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Key numbers">
          <Kpi label="Tracked keywords" value={keywords.length} hint={`${mains.length} app${mains.length === 1 ? '' : 's'}`} icon={<IconTarget />} />
          <Kpi
            label="Average rank"
            value={total.avgRank === null ? '—' : Math.round(total.avgRank)}
            hint={`${total.ranked} keyword${total.ranked === 1 ? '' : 's'} ranking`}
            icon={<IconTrend />}
          />
          <Kpi label="In top 10" value={total.top10} hint="keywords on the first screen" icon={<IconTrophy />} />
          <Kpi
            label="Since last check"
            value={
              <span className="flex items-center gap-3">
                <Delta up by={total.up} />
                <Delta up={false} by={total.down} />
              </span>
            }
            hint="keywords moved up / down"
          />
        </section>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-6">
            <section className="card p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Your apps</h2>
                <span className="text-xs text-faint">
                  {mains.length} / {plan.maxApps}
                </span>
              </div>
              {mains.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-border-strong p-8 text-center">
                  <p className="font-medium">Add your first app</p>
                  <p className="mt-1 text-sm text-muted">
                    Paste its App Store or Google Play link below, then add keywords and competitors.
                  </p>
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
                          aria-label={`${a.name ?? a.store_id}, ${a.platform === 'ios' ? 'App Store' : 'Google Play'}: ${kw} keywords, ${s.top10} in top 10`}
                          className="lift group flex h-full flex-col rounded-xl border border-border bg-surface-2/40 p-4 hover:border-border-strong"
                        >
                          <div className="flex items-center gap-3">
                            <AppIcon src={a.icon_url} name={a.name ?? a.store_id} size={44} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium group-hover:text-accent-text">{a.name ?? a.store_id}</p>
                              <p className="truncate text-xs text-faint">
                                {a.developer ?? (a.name ? '' : 'Fetching details…')}
                              </p>
                            </div>
                            <PlatformBadge platform={a.platform} />
                          </div>
                          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                            <div className="rounded-lg bg-bg/60 py-2">
                              <dt className="text-[11px] text-faint">Keywords</dt>
                              <dd className="font-semibold tabular-nums">{kw}</dd>
                            </div>
                            <div className="rounded-lg bg-bg/60 py-2">
                              <dt className="text-[11px] text-faint">Top 10</dt>
                              <dd className="font-semibold tabular-nums">{s.top10}</dd>
                            </div>
                            <div className="rounded-lg bg-bg/60 py-2">
                              <dt className="text-[11px] text-faint">Avg rank</dt>
                              <dd className="font-semibold tabular-nums">{s.avgRank === null ? '—' : Math.round(s.avgRank)}</dd>
                            </div>
                          </dl>
                          <p className="mt-3 flex items-center justify-between text-xs text-faint">
                            <span>
                              {competitorCount(a.id)} competitor{competitorCount(a.id) === 1 ? '' : 's'} · {countryFlag(a.country)}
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

              <ActionForm action={addApp} className="mt-5 border-t border-border pt-5">
                <label htmlFor="url" className="label" id="add-app">
                  Add an app
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="url"
                    name="url"
                    required
                    defaultValue={typeof add === 'string' ? add.slice(0, 300) : undefined}
                    autoFocus={Boolean(add)}
                    placeholder="Paste an App Store or Google Play link"
                    className="input"
                  />
                  <SubmitButton className="btn-primary whitespace-nowrap" pendingText="Adding…">
                    Add app
                  </SubmitButton>
                </div>
                <p className="mt-2 text-xs text-faint">
                  e.g. apps.apple.com/us/app/…/id123456789 · play.google.com/store/apps/details?id=com.example
                </p>
              </ActionForm>
            </section>

            <section className="card p-5">
              <h2 className="font-semibold">Biggest moves</h2>
              <p className="mt-1 text-xs text-faint">Your apps, latest check vs the one before</p>
              {movers.length === 0 ? (
                <p className="mt-4 text-sm text-muted">No changes yet — movements show up after the second daily check.</p>
              ) : (
                <ul className="mt-3 divide-y divide-border">
                  {movers.map(({ r, app, kw, change }) => (
                    <li key={`${r.keyword_id}:${r.app_id}`}>
                      <Link
                        href={`/apps/${app.id}?k=${r.keyword_id}#chart`}
                        aria-label={`${kw!.term}, ${app.name ?? app.store_id} ${app.platform === 'ios' ? 'App Store' : 'Google Play'} ${kw!.country.toUpperCase()}: ${change > 0 ? 'up' : 'down'} ${Math.abs(change)}`}
                        className="flex items-center gap-3 rounded-lg px-1 py-2.5 hover:bg-surface-2/50"
                      >
                        <AppIcon src={app.icon_url} name={app.name ?? app.store_id} size={28} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{kw!.term}</p>
                          <p className="truncate text-xs text-faint">
                            {app.name ?? app.store_id} · {app.platform === 'ios' ? 'App Store' : 'Google Play'} ·{' '}
                            {kw!.country.toUpperCase()}
                          </p>
                        </div>
                        <span className="text-sm tabular-nums text-muted">
                          {r.latest_rank === null ? `was #${r.prev_rank}` : r.prev_rank === null ? `now #${r.latest_rank}` : `#${r.prev_rank} → #${r.latest_rank}`}
                        </span>
                        <span className="w-24 text-right text-sm">
                          {r.latest_rank === null ? (
                            <span className="rounded bg-down/15 px-1.5 py-0.5 text-[11px] font-semibold text-down">Dropped out</span>
                          ) : r.prev_rank === null ? (
                            <span className="rounded bg-up/15 px-1.5 py-0.5 text-[11px] font-semibold text-up">New</span>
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
                <h2 className="font-semibold">{plan.name}</h2>
                {canUpgrade(plan) && (
                  <Link href="/billing" className="text-sm text-accent-text hover:underline">
                    Upgrade
                  </Link>
                )}
              </div>
              <UsageBar label="Keywords" used={keywords.length} max={plan.maxKeywords} />
              <UsageBar label="Apps" used={mains.length} max={plan.maxApps} />
              <p className="text-xs text-faint">Up to {plan.maxCompetitorsPerApp} competitors per app.</p>
            </div>

            <ActionForm action={setAlerts} className="card p-5" resetOnSuccess={false}>
              <h2 className="flex items-center gap-2 font-semibold">
                <IconBell className="text-faint" /> Email alerts
              </h2>
              <p className="mt-1 text-sm text-muted">
                One email per day when a keyword moves 5+ places, enters or leaves the top 10, or appears / disappears.
              </p>
              <label className="mt-4 flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  name="enabled"
                  defaultChecked={profile?.alerts_enabled ?? true}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#2563eb]"
                />
                <span className="min-w-0 break-words">Send alerts to {profile?.email ?? user.email}</span>
              </label>
              <SubmitButton className="btn-ghost mt-4 w-full">Save</SubmitButton>
            </ActionForm>

            <p className="px-1 text-xs leading-relaxed text-faint">
              App Store ranks come from iTunes Search data and can differ slightly from what you see on a device.
            </p>
          </aside>
        </div>
      </main>
    </AppShell>
  );
}
