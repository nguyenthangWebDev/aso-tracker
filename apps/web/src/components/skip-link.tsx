'use client';

import type { Locale } from '@/i18n/config';
import { useUiLocale } from './use-ui-locale';

/** "Skip to content" in the page's language (root layout is shared by every locale). */
export function SkipLink({ labels }: { labels: Record<Locale, string> }) {
  const locale = useUiLocale();
  return (
    <a href="#main" className="btn-primary sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">
      {labels[locale]}
    </a>
  );
}
