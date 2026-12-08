import 'server-only';
import { cookies } from 'next/headers';
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from './config';

/** Language for signed-in app pages (dynamic routes only — never call from cached public pages). */
export async function cookieLocale(): Promise<Locale> {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : DEFAULT_LOCALE;
}

/** Resolve the [lang] route param (layout already 404s invalid values). */
export function routeLocale(lang: string): Locale {
  return isLocale(lang) ? lang : DEFAULT_LOCALE;
}
