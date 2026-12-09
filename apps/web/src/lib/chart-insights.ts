import { chartMovement, type TopChartItem } from '@aso/shared';

/**
 * Facts derived from today's chart vs. yesterday's, used for the
 * "Today at a glance" paragraph on each chart page. Each page gets its own
 * data-driven text, so the 3,000+ chart pages are not near-duplicates.
 */
export interface ChartMove {
  name: string;
  position: number;
  by: number;
}

export interface ChartInsights {
  leaders: string[];
  /** null when there is no previous day to compare with */
  newEntries: number | null;
  dropped: number | null;
  climber: ChartMove | null;
  faller: ChartMove | null;
  topDeveloper: { name: string; count: number } | null;
}

export function chartInsights(items: readonly TopChartItem[], previous: readonly TopChartItem[] | null): ChartInsights {
  const leaders = items.slice(0, 3).map((a) => a.name);
  let newEntries: number | null = null;
  let dropped: number | null = null;
  let climber: ChartMove | null = null;
  let faller: ChartMove | null = null;

  if (previous && previous.length > 0) {
    newEntries = 0;
    items.forEach((a, i) => {
      const m = chartMovement(a.id, i + 1, previous);
      if (m.kind === 'new') newEntries!++;
      else if (m.kind === 'up' && (!climber || m.by > climber.by)) climber = { name: a.name, position: i + 1, by: m.by };
      else if (m.kind === 'down' && (!faller || m.by > faller.by)) faller = { name: a.name, position: i + 1, by: m.by };
    });
    const now = new Set(items.map((a) => a.id));
    dropped = previous.filter((p) => !now.has(p.id)).length;
  }

  const byDev = new Map<string, number>();
  for (const a of items) {
    const d = a.developer?.trim();
    if (d) byDev.set(d, (byDev.get(d) ?? 0) + 1);
  }
  let topDeveloper: ChartInsights['topDeveloper'] = null;
  for (const [name, count] of byDev) {
    if (count >= 2 && (!topDeveloper || count > topDeveloper.count)) topDeveloper = { name, count };
  }

  return { leaders, newEntries, dropped, climber, faller, topDeveloper };
}
