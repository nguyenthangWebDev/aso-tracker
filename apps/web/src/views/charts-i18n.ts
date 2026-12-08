import { countryName } from '@aso/shared';
import { localCountryName, type Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages';

/** Localized chart category name (falls back to the id). */
export function categoryLabel(m: Messages, id: string): string {
  return (m.common.chartCategories as Record<string, string>)[id] ?? id;
}

/** Localized country name for a chart country code. */
export function countryLabel(lang: Locale, code: string): string {
  return localCountryName(lang, code, countryName(code));
}
