'use client';

import type { Locale } from '@/i18n/config';
import { useUiLocale } from './use-ui-locale';

/** Shows the variant for the current language; for shared files that can't know it on the server. */
export function LocaleVariant({ variants }: { variants: Record<Locale, React.ReactNode> }) {
  return <>{variants[useUiLocale()]}</>;
}
