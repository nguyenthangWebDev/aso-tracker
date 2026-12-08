export type ActionState = {
  ok: boolean;
  message: string;
  /** show an "Upgrade" link next to the message */
  upgrade?: boolean;
} | null;

export const fail = (message: string, upgrade = false): ActionState => ({ ok: false, message, upgrade });
/** The database enforces plan limits too (trigger raises "plan_limit:<what>"). Strings come from messages.app.actions. */
export function planLimitMessage(
  err: { message?: string } | null | undefined,
  t: { limitKeywords: string; limitApps: string; limitCompetitors: string },
): string | null {
  const m = /plan_limit:(\w+)/.exec(err?.message ?? '');
  if (!m) return null;
  return m[1] === 'keywords' ? t.limitKeywords : m[1] === 'apps' ? t.limitApps : t.limitCompetitors;
}

export const success = (message: string): ActionState => ({ ok: true, message });
