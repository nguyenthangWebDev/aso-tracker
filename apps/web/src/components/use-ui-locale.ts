'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { LOCALE_COOKIE, isLocale, splitLocale, type Locale } from '@/i18n/config';

/** Signed-in area: no URL prefix, language comes from the `lang` cookie (see i18n/server.ts). */
const COOKIE_PATHS = /^\/(dashboard|apps|billing|account|login|auth)(\/|$)/;

/**
 * Language for UI rendered by shared, cached files (root layout, not-found) that
 * can't read params or cookies on the server. The URL prefix is known during SSR;
 * the cookie (signed-in pages only) is read after mount.
 */
export function useUiLocale(): Locale {
  const pathname = usePathname() ?? '/';
  const { locale } = splitLocale(pathname);
  const [cookieLocale, setCookieLocale] = useState<Locale | null>(null);
  const fromCookie = locale === 'en' && COOKIE_PATHS.test(pathname);
  useEffect(() => {
    if (!fromCookie) return;
    const v = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`))?.[1];
    setCookieLocale(isLocale(v) ? v : null);
  }, [fromCookie]);
  return fromCookie && cookieLocale ? cookieLocale : locale;
}
