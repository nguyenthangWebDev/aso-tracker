// Rank-change alerts: compare today's rank with the last measurement before
// today, and send ONE email per user with all their changes (Resend).

export const DEFAULT_ALERT_THRESHOLD = 5;

export type ChangeReason = 'threshold' | 'top10' | 'appeared' | 'disappeared';

export interface RankChange {
  prev: number | null;
  curr: number | null;
  /** positive = moved up (better). null when one side is unranked */
  delta: number | null;
  improved: boolean;
  reason: ChangeReason;
}

/**
 * Alert when: |change| >= threshold, entering/leaving the top 10,
 * or going from unranked → ranked (and back).
 */
export function detectChange(
  prev: number | null,
  curr: number | null,
  threshold = DEFAULT_ALERT_THRESHOLD,
): RankChange | null {
  if (prev === null && curr === null) return null;
  if (prev === null) return { prev, curr, delta: null, improved: true, reason: 'appeared' };
  if (curr === null) return { prev, curr, delta: null, improved: false, reason: 'disappeared' };
  if (prev === curr) return null;
  const delta = prev - curr;
  const improved = delta > 0;
  const crossedTop10 = (prev > 10) !== (curr > 10);
  if (crossedTop10) return { prev, curr, delta, improved, reason: 'top10' };
  if (Math.abs(delta) >= threshold) return { prev, curr, delta, improved, reason: 'threshold' };
  return null;
}

export interface PrevRow {
  keyword_id: string;
  app_id: string;
  rank: number | null;
  checked_on: string;
}

/** From rows before today, keep the most recent one per (keyword, app). */
export function latestByPair(rows: readonly PrevRow[]): Map<string, PrevRow> {
  const out = new Map<string, PrevRow>();
  for (const r of rows) {
    const k = `${r.keyword_id}:${r.app_id}`;
    const cur = out.get(k);
    if (!cur || r.checked_on > cur.checked_on) out.set(k, r);
  }
  return out;
}

export interface AlertItem {
  appId: string;
  appName: string;
  platform: 'ios' | 'android';
  term: string;
  country: string;
  change: RankChange;
}

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const fmtRank = (r: number | null) => (r === null ? 'unranked' : `#${r}`);

export function describeChange(c: RankChange): string {
  const arrow = c.improved ? '▲' : '▼';
  const amount = c.delta === null ? '' : ` ${Math.abs(c.delta)}`;
  const note =
    c.reason === 'top10'
      ? c.improved
        ? ' — entered top 10'
        : ' — left top 10'
      : c.reason === 'appeared'
        ? ' — now ranking'
        : c.reason === 'disappeared'
          ? ' — dropped out of results'
          : '';
  return `${fmtRank(c.prev)} → ${fmtRank(c.curr)} ${arrow}${amount}${note}`;
}

/** Build the single daily email for one user. Items are grouped by app. */
export function buildAlertEmail(items: readonly AlertItem[], siteUrl: string, date: string): EmailContent {
  const ups = items.filter((i) => i.change.improved).length;
  const downs = items.length - ups;
  const subject = `Rank changes ${date}: ${ups} up, ${downs} down`;

  const byApp = new Map<string, AlertItem[]>();
  for (const i of items) {
    const list = byApp.get(i.appId) ?? [];
    list.push(i);
    byApp.set(i.appId, list);
  }
  const base = siteUrl.replace(/\/+$/, '');

  const textParts: string[] = [`Keyword rank changes for ${date} (UTC)`, ''];
  const htmlParts: string[] = [
    `<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:600px;margin:0 auto;color:#111">`,
    `<h2 style="margin:0 0 4px">Keyword rank changes</h2>`,
    `<p style="margin:0 0 16px;color:#555">${escapeHtml(date)} (UTC) · ${ups} up · ${downs} down</p>`,
  ];

  for (const [appId, list] of byApp) {
    const first = list[0]!;
    const sorted = [...list].sort((a, b) => Number(b.change.improved) - Number(a.change.improved) || a.term.localeCompare(b.term));
    const url = `${base}/apps/${appId}`;
    textParts.push(`${first.appName} (${first.platform === 'ios' ? 'App Store' : 'Google Play'})`);
    htmlParts.push(
      `<h3 style="margin:20px 0 8px"><a href="${escapeHtml(url)}" style="color:#4f46e5;text-decoration:none">${escapeHtml(first.appName)}</a> <span style="color:#888;font-weight:normal;font-size:13px">${first.platform === 'ios' ? 'App Store' : 'Google Play'}</span></h3>`,
      `<table style="width:100%;border-collapse:collapse;font-size:14px">`,
    );
    for (const i of sorted) {
      const line = describeChange(i.change);
      textParts.push(`  ${i.term} [${i.country.toUpperCase()}]: ${line}`);
      const color = i.change.improved ? '#15803d' : '#b91c1c';
      htmlParts.push(
        `<tr><td style="padding:6px 0;border-bottom:1px solid #eee">${escapeHtml(i.term)} <span style="color:#888">${escapeHtml(i.country.toUpperCase())}</span></td>` +
          `<td style="padding:6px 0;border-bottom:1px solid #eee;text-align:right;color:${color};white-space:nowrap">${escapeHtml(line)}</td></tr>`,
      );
    }
    htmlParts.push(`</table>`);
    textParts.push(`  ${url}`, '');
  }

  const settings = `${base}/dashboard`;
  textParts.push(`Ranks are based on public store search data and may differ slightly from what you see on a device.`);
  textParts.push(`Turn off alerts: ${settings}`);
  htmlParts.push(
    `<p style="margin:24px 0 0;color:#888;font-size:12px">Ranks are based on public store search data and may differ slightly from what you see on a device. ` +
      `<a href="${escapeHtml(settings)}" style="color:#888">Turn off alerts</a></p></div>`,
  );

  return { subject, html: htmlParts.join('\n'), text: textParts.join('\n') };
}

export async function sendEmail(
  apiKey: string,
  from: string,
  to: string,
  content: EmailContent,
): Promise<void> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject: content.subject, html: content.html, text: content.text }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    throw new Error(`Resend HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
}
