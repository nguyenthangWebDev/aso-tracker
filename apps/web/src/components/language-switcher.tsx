'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LOCALES, LOCALE_COOKIE, LOCALE_NAMES, isLocalizedPath, lp, splitLocale, type Locale } from '@/i18n/config';
import { IconChevronDown, IconGlobe } from './icons';

function remember(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

/** Public pages switch by URL (/vi/…); app pages (dashboard…) by cookie + refresh. */
export function LanguageSwitcher({ current, label }: { current: Locale; label: string }) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const { path } = splitLocale(pathname);
  const localized = isLocalizedPath(path);

  return (
    <details className="relative">
      <summary
        className="flex min-h-10 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-border-strong px-2.5 text-sm font-semibold text-text hover:bg-surface-2 [&::-webkit-details-marker]:hidden"
        aria-label={`${label}: ${LOCALE_NAMES[current]}`}
      >
        <IconGlobe className="hidden text-muted sm:block" />
        <span className="uppercase">{current}</span>
        <IconChevronDown className="text-muted" />
      </summary>
      <ul className="absolute right-0 z-40 mt-2 min-w-40 rounded-lg border border-border bg-surface p-1 shadow-xl shadow-black/40" role="list">
        {LOCALES.map((l) => (
          <li key={l}>
            {localized ? (
              <Link
                href={lp(l, path)}
                hrefLang={l}
                lang={l}
                onClick={() => remember(l)}
                aria-current={l === current ? 'true' : undefined}
                className={`block rounded-md px-3 py-2 text-sm ${l === current ? 'bg-surface-2 text-text' : 'text-muted hover:bg-surface-2 hover:text-text'}`}
              >
                {LOCALE_NAMES[l]}
              </Link>
            ) : (
              <button
                type="button"
                lang={l}
                onClick={() => {
                  remember(l);
                  router.refresh();
                }}
                aria-current={l === current ? 'true' : undefined}
                className={`block w-full rounded-md px-3 py-2 text-left text-sm ${l === current ? 'bg-surface-2 text-text' : 'text-muted hover:bg-surface-2 hover:text-text'}`}
              >
                {LOCALE_NAMES[l]}
              </button>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}
