'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts';

export interface ChartSeries {
  id: string;
  name: string;
  /** Fixed per app (slot order: main app first, then competitors by age). */
  color: string;
}

export type ChartPoint = { date: string } & Record<string, number | null | string>;

const fmtDate = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function RankTooltip({ active, payload, label, series }: TooltipContentProps<number, string> & { series: ChartSeries[] }) {
  if (!active || !payload) return null;
  const point = payload[0]?.payload as ChartPoint | undefined;
  if (!point) return null;
  const rows = series
    .map((s) => ({ s, rank: point[s.id] as number | null | undefined }))
    .sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity));
  return (
    <div className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs shadow-xl">
      <div className="mb-1.5 font-medium text-text">{fmtDate(String(label))}</div>
      {rows.map(({ s, rank }) => (
        <div key={s.id} className="flex items-center justify-between gap-6 py-0.5">
          <span className="flex items-center gap-2 text-muted">
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} aria-hidden="true" />
            {s.name}
          </span>
          <span className="tabular-nums text-text">{typeof rank === 'number' ? `#${rank}` : 'not ranked'}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * A line can't draw a day that has no ranked neighbours, so such days would be
 * invisible. Draw a marker only for those isolated points.
 */
function IsolatedDot({
  cx,
  cy,
  index,
  data,
  seriesId,
  color,
}: {
  cx?: number;
  cy?: number;
  index?: number;
  data: ChartPoint[];
  seriesId: string;
  color: string;
}) {
  const i = index ?? -1;
  const ranked = (j: number) => typeof data[j]?.[seriesId] === 'number';
  if (cx == null || cy == null || !ranked(i) || ranked(i - 1) || ranked(i + 1)) {
    return <g key={`${seriesId}-${i}`} />;
  }
  return <circle key={`${seriesId}-${i}`} cx={cx} cy={cy} r={4} fill={color} stroke="#18181b" strokeWidth={2} />;
}

export function RankChart({ series, data, notRankedLabel }: { series: ChartSeries[]; data: ChartPoint[]; notRankedLabel: string }) {
  const hasAny = data.some((p) => series.some((s) => typeof p[s.id] === 'number'));
  return (
    <div>
      {series.length > 1 && (
        <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted" aria-label="Legend">
          {series.map((s, i) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className="inline-block h-0.5 w-4 rounded-full" style={{ background: s.color }} aria-hidden="true" />
              <span className={i === 0 ? 'font-medium text-text' : ''}>{s.name}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="h-72 w-full">
        {hasAny ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
              <CartesianGrid stroke="#2e2e35" strokeDasharray="0" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={fmtDate}
                stroke="#71717a"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: '#2e2e35' }}
                minTickGap={28}
              />
              <YAxis
                reversed
                allowDecimals={false}
                domain={[1, 'dataMax']}
                stroke="#71717a"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => `#${v}`}
                width={48}
              />
              <Tooltip
                content={(props) => <RankTooltip {...(props as TooltipContentProps<number, string>)} series={series} />}
                cursor={{ stroke: '#71717a', strokeWidth: 1 }}
              />
              {series.map((s, i) => (
                <Line
                  key={s.id}
                  type="monotone"
                  dataKey={s.id}
                  name={s.name}
                  stroke={s.color}
                  strokeWidth={i === 0 ? 2.5 : 2}
                  dot={(props: { cx?: number; cy?: number; index?: number }) => (
                    <IsolatedDot cx={props.cx} cy={props.cy} index={props.index} data={data} seriesId={s.id} color={s.color} />
                  )}
                  activeDot={{ r: 4, strokeWidth: 2, stroke: '#18181b' }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted">
            No ranking data yet for this keyword ({notRankedLabel}). Ranks update daily.
          </div>
        )}
      </div>
      <p className="mt-2 text-xs text-faint">Rank 1 is at the top. Gaps mean the app was not in the top results that day.</p>
    </div>
  );
}
