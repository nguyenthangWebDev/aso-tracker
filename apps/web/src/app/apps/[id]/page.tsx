import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  COUNTRIES,
  addDays,
  canUpgrade,
  countryFlag,
  fetchAllPages,
  storeUrl,
  utcToday,
  type AppRow,
  type RankSummaryRow,
} from '@aso/shared';
import { requireUserWithPlan } from '@/lib/auth';
import { AppHeader } from '@/components/app-header';
import { AppIcon, PlatformBadge } from '@/components/app-icon';
import { ActionForm, ConfirmButton, SubmitButton } from '@/components/forms';
import { RankChart, type ChartPoint, type ChartSeries } from '@/components/rank-chart';
import { dayRange, rankDelta, seriesColor, type RankDelta } from '@/lib/format';
import { deleteApp } from '@/app/dashboard/actions';
import { addCompetitor, addKeywords, deleteCompetitor, deleteKeyword } from './actions';
import { Delta, IconBack, IconExternal } from '@/components/icons';

export const metadata: Metadata = { title: 'App' };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AppPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ k?: string; r?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  if (!UUID_RE.test(id)) notFound();
  const { supabase, user, plan } = await requireUserWithPlan();

  const { data: app } = await supabase.from('apps').select('*').eq('id', id).is('parent_app_id', null).maybeSingle();
  if (!app) notFound();

  const [compsRes, keywordRows, summary] = await Promise.all([
    supabase.from('apps').select('*').eq('parent_app_id', id).order('created_at'),
    fetchAllPages((from, to) =>
      supabase.from('keywords').select('*').eq('app_id', id).order('created_at').order('id').range(from, to),
    ),
    fetchAllPages<RankSummaryRow>((from, to) => supabase.rpc('rank_summary', { p_app_id: id }).range(from, to)),
  ]);
  if (compsRes.error) throw new Error(compsRes.error.message);
  const competitors = compsRes.data ?? [];
  const allApps: AppRow[] = [app, ...competitors];
  const appName = (a: AppRow) => a.name ?? a.store_id;

  const byPair = new Map(summary.map((s) => [`${s.keyword_id}:${s.app_id}`, s]));
  // Best rank of the main app first, then unranked, then not yet checked; ties by term.
  const sortRank = (kid: string) => {
    const r = byPair.get(`${kid}:${id}`);
    return r ? (r.latest_rank ?? 100_000) : 200_000;
  };
  const keywords = [...keywordRows].sort(
    (a, b) => sortRank(a.id) - sortRank(b.id) || a.term.localeCompare(b.term) || a.country.localeCompare(b.country),
  );
  const topN = app.platform === 'ios' ? 200 : 250;

  // Chart: selected keyword + range
  const range = sp.r === '90' ? 90 : 30;
  const selected = keywords.find((k) => k.id === sp.k) ?? keywords[0] ?? null;
  const today = utcToday();
  let chartData: ChartPoint[] = [];
  if (selected) {
    const since = addDays(today, -(range - 1));
    const { data: hist, error } = await supabase
      .from('rankings')
      .select('app_id, rank, checked_on')
      .eq('keyword_id', selected.id)
      .gte('checked_on', since)
      .order('checked_on');
    if (error) throw new Error(error.message);
    const byDay = new Map<string, ChartPoint>();
    for (const d of dayRange(since, today)) byDay.set(d, { date: d });
    for (const h of hist ?? []) {
      const p = byDay.get(h.checked_on);
      if (p) p[h.app_id] = h.rank;
    }
    // Trim leading days before the first measurement so the chart isn't mostly empty.
    const days = [...byDay.values()];
    const first = days.findIndex((p) => allApps.some((a) => a.id in p));
    chartData = first > 0 ? days.slice(first) : days;
  }
  const series: ChartSeries[] = allApps.map((a, i) => ({ id: a.id, name: appName(a), color: seriesColor(i) }));

  const sameCountry = new Set(keywords.map((k) => k.country)).size <= 1;
  const atCompetitorLimit = competitors.length >= plan.maxCompetitorsPerApp;
  const link = (k: string, r = range) => `/apps/${id}?k=${k}&r=${r}#chart`;

  return (
    <>
      <AppHeader email={user.email ?? ''} planName={plan.name} />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-text"><IconBack /> All apps</Link>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <AppIcon src={app.icon_url} name={appName(app)} size={64} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-2xl font-semibold">{appName(app)}</h1>
              <PlatformBadge platform={app.platform} />
            </div>
            <p className="text-sm text-muted">
              {app.developer ?? (app.name ? '' : 'Fetching app details — updates within 24h')}{' '}
              <a href={storeUrl(app.platform, app.store_id, app.country)} target="_blank" rel="noreferrer" className="text-accent-text hover:underline">
                View in store <IconExternal className="inline" />
              </a>
            </p>
          </div>
          <form action={deleteApp.bind(null, app.id)}>
            <ConfirmButton label="Delete app" confirmText="Delete this app, its keywords, competitors and all ranking history?" />
          </form>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-6">
            {/* Chart */}
            <section id="chart" className="card scroll-mt-6 p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-semibold">
                  {selected ? (
                    <>
                      “{selected.term}” <span className="font-normal text-muted">{countryFlag(selected.country)} {selected.country.toUpperCase()}</span>
                    </>
                  ) : (
                    'Rank history'
                  )}
                </h2>
                {selected && (
                  <div className="flex rounded-lg border border-border p-0.5 text-xs" role="group" aria-label="Time range">
                    {[30, 90].map((r) => (
                      <Link
                        key={r}
                        href={link(selected.id, r)}
                        aria-current={r === range ? 'true' : undefined}
                        className={`rounded-md px-3 py-1 ${r === range ? 'bg-surface-2 text-text' : 'text-muted hover:text-text'}`}
                      >
                        {r} days
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              {selected ? (
                <RankChart series={series} data={chartData} notRankedLabel={`top ${topN}`} />
              ) : (
                <p className="py-12 text-center text-sm text-muted">Add keywords to see rank history.</p>
              )}
            </section>

            {/* Keyword table */}
            <section className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-border px-5 py-3">
                <h2 className="font-semibold">Keywords <span className="font-normal text-muted">({keywords.length})</span></h2>
                <span className="text-xs text-faint">
                  {app.platform === 'ios' ? 'Rank from iTunes Search data' : 'Rank from Google Play search'} · top {topN}
                </span>
              </div>
              {keywords.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-muted">No keywords yet — add some on the right.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-xs text-muted">
                      <tr>
                        <th className="px-5 py-2.5 font-medium">Keyword</th>
                        {!sameCountry && <th className="px-2 py-2.5 font-medium">Country</th>}
                        <th className="px-2 py-2.5 text-right font-medium">Rank</th>
                        <th className="px-2 py-2.5 text-right font-medium">Change</th>
                        {competitors.map((c) => (
                          <th key={c.id} className="max-w-28 truncate px-2 py-2.5 text-right font-medium" title={appName(c)}>
                            {appName(c)}
                          </th>
                        ))}
                        <th className="w-10 px-2 py-2.5"><span className="sr-only">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {keywords.map((k) => {
                        const mine = byPair.get(`${k.id}:${app.id}`);
                        const isSelected = selected?.id === k.id;
                        return (
                          <tr key={k.id} className={`border-t border-border ${isSelected ? 'bg-surface-2/60' : 'hover:bg-surface-2/30'}`}>
                            <td className="whitespace-nowrap px-5 py-2.5">
                              <Link href={link(k.id)} className="hover:text-accent-text">{k.term}</Link>
                              {sameCountry && <span className="ml-2 text-xs text-faint">{k.country.toUpperCase()}</span>}
                            </td>
                            {!sameCountry && (
                              <td className="whitespace-nowrap px-2 py-2.5 text-muted">{countryFlag(k.country)} {k.country.toUpperCase()}</td>
                            )}
                            <td className="px-2 py-2.5 text-right">
                              <RankCell row={mine} topN={topN} strong />
                            </td>
                            <td className="px-2 py-2.5 text-right">
                              <DeltaCell delta={rankDelta(mine?.prev_rank, mine?.latest_rank, Boolean(mine?.prev_on))} />
                            </td>
                            {competitors.map((c) => (
                              <td key={c.id} className="px-2 py-2.5 text-right">
                                <RankCell row={byPair.get(`${k.id}:${c.id}`)} topN={topN} />
                              </td>
                            ))}
                            <td className="px-2 py-2.5 text-right">
                              <form action={deleteKeyword.bind(null, app.id, k.id)}>
                                <ConfirmButton icon label={`Stop tracking ${k.term}`} confirmText={`Stop tracking “${k.term}”? Its history will be deleted.`} />
                              </form>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-6">
            <ActionForm action={addKeywords.bind(null, app.id)} className="card space-y-3 p-5">
              <h2 className="font-semibold">Add keywords</h2>
              <div>
                <label htmlFor="keywords" className="label">Keywords — one per line</label>
                <textarea id="keywords" name="keywords" rows={5} required className="input font-mono" placeholder={'photo editor\ncollage maker'} />
              </div>
              <div>
                <label htmlFor="country" className="label">Country</label>
                <select id="country" name="country" defaultValue={app.country} className="input">
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {countryFlag(c.code)} {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <SubmitButton className="btn-primary w-full" pendingText="Adding…">Add keywords</SubmitButton>
            </ActionForm>

            <section className="card p-5">
              <h2 className="font-semibold">
                Competitors <span className="font-normal text-muted">({competitors.length}/{plan.maxCompetitorsPerApp})</span>
              </h2>
              {competitors.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {competitors.map((c, i) => (
                    <li key={c.id} className="flex items-center gap-3">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: seriesColor(i + 1) }} aria-hidden="true" />
                      <AppIcon src={c.icon_url} name={appName(c)} size={28} />
                      <a
                        href={storeUrl(c.platform, c.store_id, c.country)}
                        target="_blank"
                        rel="noreferrer"
                        className="min-w-0 flex-1 truncate text-sm hover:text-accent-text"
                        title={appName(c)}
                      >
                        {appName(c)}
                      </a>
                      <form action={deleteCompetitor.bind(null, app.id, c.id)}>
                        <ConfirmButton icon label={`Remove competitor ${appName(c)}`} confirmText={`Remove ${appName(c)} and its ranking history?`} />
                      </form>
                    </li>
                  ))}
                </ul>
              )}
              {atCompetitorLimit ? (
                <p className="mt-3 text-sm text-muted">
                  Competitor limit reached.{' '}
                  {canUpgrade(plan) && <Link href="/billing" className="text-accent-text hover:underline">Upgrade for more</Link>}
                </p>
              ) : (
                <ActionForm action={addCompetitor.bind(null, app.id)} className="mt-4 space-y-2">
                  <label htmlFor="comp-url" className="label">Add a competitor</label>
                  <input
                    id="comp-url"
                    name="url"
                    required
                    className="input"
                    placeholder={app.platform === 'ios' ? 'https://apps.apple.com/…/id…' : 'https://play.google.com/…?id=…'}
                  />
                  <SubmitButton className="btn-ghost w-full" pendingText="Adding…">Add competitor</SubmitButton>
                </ActionForm>
              )}
            </section>

            <p className="px-1 text-xs leading-relaxed text-faint">
              New keywords and competitors show “Pending” until the next daily check (around 01:00 UTC).
            </p>
          </aside>
        </div>
      </main>
    </>
  );
}

function RankCell({ row, topN, strong = false }: { row: RankSummaryRow | undefined; topN: number; strong?: boolean }) {
  if (!row) return <span className="text-xs text-faint" title="Updates daily">Pending</span>;
  const stale = row.latest_on < addDays(utcToday(), -2);
  if (row.latest_rank === null) {
    return <span className="text-faint" title={`Not in the top ${topN} on ${row.latest_on}`}>{`>${topN}`}</span>;
  }
  return (
    <span className={`tabular-nums ${strong ? 'font-semibold' : 'text-muted'} ${stale ? 'opacity-60' : ''}`} title={`Checked ${row.latest_on}`}>
      #{row.latest_rank}
    </span>
  );
}

function DeltaCell({ delta }: { delta: RankDelta }) {
  switch (delta.kind) {
    case 'up':
      return <Delta up by={delta.amount} />;
    case 'down':
      return <Delta up={false} by={delta.amount} />;
    case 'new':
      return <span className="text-xs text-up">new</span>;
    case 'lost':
      return <span className="text-xs text-down">out</span>;
    case 'same':
      return <span className="text-faint">–</span>;
    default:
      return <span className="text-faint"> </span>;
  }
}
