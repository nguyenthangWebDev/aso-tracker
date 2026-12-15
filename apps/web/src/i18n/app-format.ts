// Small formatting helpers for the signed-in app. Pure — safe for server and client components.
import { BETA, type Plan } from '@aso/shared';
import { INTL_LOCALE, fmt, type Locale } from './config';

export type PluralForms = { readonly one: string; readonly other: string };

/** plural('en', { one: '{n} app', other: '{n} apps' }, 2) → '2 apps'. */
export function plural(locale: Locale, forms: PluralForms, n: number, vars: Record<string, string | number> = {}): string {
  const rule = new Intl.PluralRules(INTL_LOCALE[locale]).select(n);
  return fmt(rule === 'one' ? forms.one : forms.other, { n, ...vars });
}

/** Localized plan name (the PLANS names are English). */
export function planLabel(plan: Plan, t: { free: string; freeBeta: string; pro: string; vip: string }): string {
  if (plan.id === 'vip') return t.vip;
  return plan.id === 'pro' ? t.pro : BETA ? t.freeBeta : t.free;
}

/** Full timestamp → localized date (UTC), e.g. "Dec 8, 2026". */
export function localTimestampDate(locale: Locale, iso: string | null | undefined): string | null {
  return iso
    ? new Date(iso).toLocaleDateString(INTL_LOCALE[locale], { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
    : null;
}
