export type ActionState = {
  ok: boolean;
  message: string;
  /** show an "Upgrade" link next to the message */
  upgrade?: boolean;
} | null;

export const fail = (message: string, upgrade = false): ActionState => ({ ok: false, message, upgrade });
/** The database enforces plan limits too (trigger raises "plan_limit:<what>"). */
export function planLimitMessage(err: { message?: string } | null | undefined): string | null {
  const m = /plan_limit:(\w+)/.exec(err?.message ?? '');
  if (!m) return null;
  return m[1] === 'keywords'
    ? 'You have reached the keyword limit of your plan.'
    : m[1] === 'apps'
      ? 'You have reached the app limit of your plan.'
      : 'You have reached the competitor limit for this app.';
}

export const success = (message: string): ActionState => ({ ok: true, message });
