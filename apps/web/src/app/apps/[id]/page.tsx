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
import { createClient } from '@/lib/supabase/server';
import { AppShell } from '@/components/app-shell';
import { Kpi } from '@/components/kpi';
import { KeywordTable, type KeywordRowData } from '@/components/keyword-table';
import { dailySeries, rankChange, rankStats } from '@/lib/rank-stats';
import { AppIcon, PlatformBadge } from '@/components/app-icon';
import { ActionForm, ConfirmButton, SubmitButton } from '@/components/forms';
import { RankChart, type ChartPoint, type ChartSeries } from '@/components/rank-chart';
import { dayRange, seriesColor } from '@/lib/format';
import { deleteApp } from '@/app/dashboard/actions';
import { addCompetitor, addKeywords, deleteCompetitor, removeKeyword } from './actions';
import { Delta, IconExternal, IconPlus, IconSwords, IconTarget, IconTrend, IconTrophy } from '@/components/icons';
import { DialogButton } from '@/components/dialog';
import { fmt, localCountryName } from '@/i18n/config';
import { getMessages } from '@/i18n/messages';
import { cookieLocale } from '@/i18n/server';
import { planLabel } from '@/i18n/app-format';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const msgs = getMessages(await cookieLocale());
  const fallback = msgs.app.appPage.metaFallback;
  if (!UUID_RE.test(id)) return { title: fallback };
  const supabase = await createClient();
  const { data } = await supabase.from('apps').select('name, store_id, platform').eq('id', id).maybeSingle();
  return { title: data ? `${data.name ?? data.store_id} (${msgs.common.stores[data.platform]})` : fallback };
}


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
  const locale = await cookieLocale();
  const msgs = getMessages(locale);
  const t = msgs.app.appPage;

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

  // 14-day sparkline per keyword (main app only).
  const sparkDays = dayRange(addDays(today, -13), today);
  const sparkRows = keywords.length
    ? await fetchAllPages<{ keyword_id: string; rank: number | null; checked_on: string }>((from, to) =>
        supabase
          .from('rankings')
          .select('keyword_id, rank, checked_on')
          .eq('app_id', id)
          .gte('checked_on', sparkDays[0]!)
          .order('id')
          .range(from, to),
      )
    : [];
  const sparkByKw = new Map<string, Array<{ rank: number | null; checked_on: string }>>();
  for (const r of sparkRows) {
    const list = sparkByKw.get(r.keyword_id) ?? [];
    list.push(r);
    sparkByKw.set(r.keyword_id, list);
  }

  const outside = topN + 1;
  const statusOf = (r: RankSummaryRow | undefined) => (!r ? 'pending' : r.latest_rank === null ? 'unranked' : 'ranked') as
    | 'pending'
    | 'unranked'
    | 'ranked';
  const rows: KeywordRowData[] = keywords.map((k) => {
    const mine = byPair.get(`${k.id}:${id}`);
    return {
      id: k.id,
      term: k.term,
      country: k.country,
      flag: countryFlag(k.country),
      rank: mine?.latest_rank ?? null,
      change: mine?.prev_on ? rankChange(mine.prev_rank, mine.latest_rank, outside) : null,
      changeKind: !mine?.prev_on
        ? null
        : mine.prev_rank === null && mine.latest_rank !== null
          ? 'new'
          : mine.prev_rank !== null && mine.latest_rank === null
            ? 'out'
            : 'num',
      status: statusOf(mine),
      checkedOn: mine?.latest_on ?? null,
      spark: dailySeries(sparkByKw.get(k.id) ?? [], sparkDays),
      competitors: competitors.map((c) => {
        const r = byPair.get(`${k.id}:${c.id}`);
        return { rank: r?.latest_rank ?? null, status: statusOf(r) };
      }),
    };
  });
  const stats = rankStats(summary.filter((s) => s.app_id === id));
  const atCompetitorLimit = competitors.length >= plan.maxCompetitorsPerApp;
  const link = (k: string, r = range) => `/apps/${id}?k=${k}&r=${r}#chart`;
  const kt = msgs.app.keywordTable;
  const tableText = {
    ...kt,
    outOfTop: fmt(kt.outOfTop, { n: topN }),
  };

  const addKeywordsButton = (
    <DialogButton label={t.addKeywords} title={t.addKeywords} closeLabel={t.close} icon={<IconPlus />} className="btn-primary min-h-10">
      <ActionForm action={addKeywords.bind(null, app.id)} upgradeLabel={msgs.app.forms.upgradeToPro} className="space-y-3">
            <div>
              <label htmlFor="keywords" className="label">
                {t.keywordsLabel} <span className="font-normal text-faint">{t.onePerLine}</span>
              </label>
              <textarea id="keywords" name="keywords" rows={5} required className="input text-base" placeholder={t.keywordsPlaceholder} />
            </div>
            <div>
              <label htmlFor="country" className="label">
                {t.country}
              </label>
              <select id="country" name="country" defaultValue={app.country} className="input min-h-11 text-base">
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {countryFlag(c.code)} {localCountryName(locale, c.code, c.name)}
                  </option>
                ))}
              </select>
            </div>
            <SubmitButton className="btn-primary min-h-11 w-full" pendingText={t.adding}>
              {t.addKeywords}
            </SubmitButton>
          </ActionForm>
    </DialogButton>
  );
  const addCompetitorButton = (className: string) => (
    <DialogButton label={t.addCompetitor} title={t.addACompetitor} closeLabel={t.close} icon={<IconSwords />} className={className}>
      <ActionForm action={addCompetitor.bind(null, app.id)} upgradeLabel={msgs.app.forms.upgradeToPro} className="space-y-3">
        <label htmlFor="comp-url" className="label">
          {t.competitorLinkLabel}
        </label>
        <input
          id="comp-url"
          name="url"
          required
          className="input min-h-11 text-base"
          placeholder={app.platform === 'ios' ? t.competitorPlaceholderIos : t.competitorPlaceholderAndroid}
        />
        <SubmitButton className="btn-primary min-h-11 w-full" pendingText={t.adding}>
          {t.addCompetitor}
        </SubmitButton>
      </ActionForm>
    </DialogButton>
  );

  return (
    <AppShell supabase={supabase} email={user.email ?? ''} planName={planLabel(plan, msgs.app.plans)} active={app.id}>
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <header className="flex flex-wrap items-center gap-4">
          <AppIcon src={app.icon_url} name={appName(app)} size={56} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">{appName(app)}</h1>
              <PlatformBadge platform={app.platform} />
            </div>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
              <span>{app.developer ?? (app.name ? '' : t.fetchingDetails)}</span>
              <a
                href={storeUrl(app.platform, app.store_id, app.country)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-accent-text hover:underline"
              >
                {t.viewInStore} <IconExternal />
              </a>
              <span className="text-faint">{t.checkTime}</span>
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            {addKeywordsButton}
            {!atCompetitorLimit && addCompetitorButton('btn-ghost min-h-10')}
            <form action={deleteApp.bind(null, app.id)}>
              <ConfirmButton label={t.deleteApp} confirmText={t.deleteAppConfirm} />
            </form>
          </div>
        </header>

        <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label={t.keyNumbers}>
          <Kpi label={t.keywords} value={keywords.length} hint={fmt(t.rankingInTop, { n: stats.ranked, top: topN })} icon={<IconTarget />} />
          <Kpi label={t.averageRank} value={stats.avgRank === null ? '—' : Math.round(stats.avgRank)} hint={t.acrossRanked} icon={<IconTrend />} />
          <Kpi label={t.inTop10} value={stats.top10} hint={t.firstScreen} icon={<IconTrophy />} />
          <Kpi
            label={t.sinceLastCheck}
            value={
              <span className="flex items-center gap-3">
                <Delta up by={stats.up} />
                <Delta up={false} by={stats.down} />
              </span>
            }
            hint={t.moved}
          />
        </section>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section id="chart" className="card min-w-0 scroll-mt-20 p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-faint">{t.rankHistory}</p>
                <h2 className="text-lg font-semibold">
                  {selected ? (
                    <>
                      “{selected.term}”{' '}
                      <span className="font-normal text-muted">
                        {countryFlag(selected.country)} {selected.country.toUpperCase()}
                      </span>
                    </>
                  ) : (
                    t.noKeywordSelected
                  )}
                </h2>
              </div>
              {selected && (
                <div className="flex rounded-lg border border-border p-0.5 text-sm" role="group" aria-label={t.timeRange}>
                  {[30, 90].map((r) => (
                    <Link
                      key={r}
                      href={link(selected.id, r)}
                      scroll={false}
                      aria-current={r === range ? 'true' : undefined}
                      className={`flex min-h-9 items-center rounded-md px-3 ${r === range ? 'bg-surface-2 text-text' : 'text-muted hover:text-text'}`}
                    >
                      {fmt(t.days, { n: r })}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            {selected ? (
              <RankChart
                series={series}
                data={chartData}
                notRankedLabel={fmt(t.notRankedLabel, { n: topN })}
                title={fmt(t.chartTitle, { term: selected.term, country: selected.country.toUpperCase(), n: range })}
                locale={locale}
                text={msgs.app.chart}
              />
            ) : (
              <div className="flex flex-col items-center gap-4 py-12 text-center">
                <p className="max-w-sm text-sm text-muted">{t.addKeywordsToSee}</p>
                {addKeywordsButton}
              </div>
            )}
          </section>

          <section className="card self-start p-5" aria-labelledby="competitors-h">
            <h2 id="competitors-h" className="flex items-center gap-2 font-semibold">
              <IconSwords className="text-faint" /> {t.competitors}{' '}
              <span className="font-normal text-muted">
                ({competitors.length}/{plan.maxCompetitorsPerApp})
              </span>
            </h2>
            <ul className="mt-3 space-y-1">
              <li className="flex items-center gap-3 px-1 py-1">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: seriesColor(0) }} aria-hidden="true" />
                <AppIcon src={app.icon_url} name={appName(app)} size={28} />
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{appName(app)}</span>
                <span className="text-xs text-faint">{t.yourApp}</span>
              </li>
              {competitors.map((c, i) => (
                <li key={c.id} className="flex items-center gap-3 rounded-lg px-1 py-1 hover:bg-surface-2/40">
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
                    <ConfirmButton icon label={fmt(t.removeCompetitor, { name: appName(c) })} confirmText={fmt(t.removeCompetitorConfirm, { name: appName(c) })} />
                  </form>
                </li>
              ))}
            </ul>
            {competitors.length === 0 && <p className="mt-3 text-sm text-muted">{fmt(t.noCompetitors, { n: plan.maxCompetitorsPerApp })}</p>}
            {atCompetitorLimit ? (
              <p className="mt-3 text-sm text-muted">
                {t.competitorLimitReached}{' '}
                {canUpgrade(plan) && (
                  <Link href="/billing" className="text-accent-text hover:underline">
                    {t.upgradeForMore}
                  </Link>
                )}
              </p>
            ) : (
              <div className="mt-4">{addCompetitorButton('btn-ghost min-h-10 w-full')}</div>
            )}
          </section>
        </div>

        <div className="mt-6 space-y-2">
          <KeywordTable
            appId={app.id}
            rows={rows}
            competitorNames={competitors.map(appName)}
            topN={topN}
            selectedId={selected?.id ?? null}
            range={range}
            removeAction={removeKeyword}
            locale={locale}
            text={tableText}
          />
          <p className="px-1 text-xs text-faint">
            {fmt(t.sourceFooter, { source: app.platform === 'ios' ? t.sourceIos : t.sourceAndroid, n: topN })}
          </p>
        </div>
      </main>
    </AppShell>
  );
}
