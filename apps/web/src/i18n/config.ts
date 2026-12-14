// Locales: English lives at the root (/top-charts), the others under a prefix
// (/vi/top-charts). Pure module — safe for server, client and middleware.

export const LOCALES = ['en', 'vi', 'zh', 'ja', 'hi'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const PREFIXED_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE) as Exclude<Locale, 'en'>[];

/** Cookie remembering the chosen language (used by the signed-in app pages). */
export const LOCALE_COOKIE = 'lang';

export const LOCALE_NAMES: Record<Locale, string> = { en: 'English', vi: 'Tiếng Việt', zh: '中文', ja: '日本語', hi: 'हिन्दी' };
export const HTML_LANG: Record<Locale, string> = { en: 'en', vi: 'vi', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
export const INTL_LOCALE: Record<Locale, string> = { en: 'en-US', vi: 'vi-VN', zh: 'zh-CN', ja: 'ja-JP', hi: 'hi-IN' };

export function isLocale(x: unknown): x is Locale {
  return typeof x === 'string' && (LOCALES as readonly string[]).includes(x);
}

/** Localized path: lp('vi', '/ideas') → '/vi/ideas'; lp('en', '/ideas') → '/ideas'. Keeps ?query and #hash. */
export function lp(locale: Locale, path: string): string {
  if (locale === DEFAULT_LOCALE) return path;
  if (path === '/' || path === '') return `/${locale}`;
  if (path.startsWith('/#') || path.startsWith('/?')) return `/${locale}${path.slice(1)}`;
  return `/${locale}${path}`;
}

/** '/vi/ideas' → { locale: 'vi', path: '/ideas' }; '/ideas' → { locale: 'en', path: '/ideas' }. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const seg = pathname.split('/')[1];
  if (isLocale(seg) && seg !== DEFAULT_LOCALE) {
    const rest = pathname.slice(seg.length + 1);
    return { locale: seg, path: rest || '/' };
  }
  return { locale: DEFAULT_LOCALE, path: pathname || '/' };
}

/** Pages that exist in every language (the public, cached ones). */
export function isLocalizedPath(path: string): boolean {
  return (
    path === '/' ||
    path === '/pricing' ||
    path === '/keyword-rank-checker' ||
    path === '/help' ||
    path.startsWith('/rising-apps') ||
    path.startsWith('/top-charts') ||
    path.startsWith('/ideas')
  );
}

/** hreflang alternates for generateMetadata: { en: '/x', vi: '/vi/x', …, 'x-default': '/x' }. */
export function languageAlternates(path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const l of LOCALES) out[HTML_LANG[l]] = lp(l, path);
  out['x-default'] = path;
  return out;
}

/** "Hello {name}" + { name: 'A' } → "Hello A". */
export function fmt(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

const regionNames = new Map<Locale, Intl.DisplayNames | null>();
/** Country name in the given language (falls back to the English name). */
export function localCountryName(locale: Locale, code: string, fallback: string): string {
  if (!regionNames.has(locale)) {
    try {
      regionNames.set(locale, new Intl.DisplayNames([INTL_LOCALE[locale]], { type: 'region' }));
    } catch {
      regionNames.set(locale, null);
    }
  }
  try {
    return regionNames.get(locale)?.of(code.toUpperCase()) ?? fallback;
  } catch {
    return fallback;
  }
}

export function localDate(locale: Locale, isoDay: string, style: 'short' | 'long' = 'short'): string {
  return new Date(`${isoDay}T00:00:00Z`).toLocaleDateString(INTL_LOCALE[locale], {
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
