import { NextResponse, type NextRequest } from 'next/server';
import { chartPath, getChartCategory, isChartType, CHART_COUNTRIES } from '@aso/shared';
import { updateSession } from '@/lib/supabase/middleware';
import { isKnownPath } from '@/lib/route-guard';
import { HTML_LANG, lp, splitLocale, type Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages/types';
import { common as en } from '@/i18n/messages/en/common';
import { common as vi } from '@/i18n/messages/vi/common';
import { common as zh } from '@/i18n/messages/zh/common';
import { common as ja } from '@/i18n/messages/ja/common';
import { common as hi } from '@/i18n/messages/hi/common';

// Same values as next.config.ts headers(), which don't apply to responses
// created here (redirects, 404s).
const SECURITY_HEADERS: Record<string, string> = {
  'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  'X-Frame-Options': 'DENY',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function secure<T extends Response>(res: T): T {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.headers.set(k, v);
  return res;
}

// Minimal 404 for unknown paths, in the language of the URL prefix (cache-safe: no cookie).
const NOT_FOUND_TEXT: Record<Locale, Messages['common']['notFound']> = {
  en: en.notFound, vi: vi.notFound, zh: zh.notFound, ja: ja.notFound, hi: hi.notFound,
};
function notFoundHtml(pathname: string): string {
  const { locale } = splitLocale(pathname);
  const t = NOT_FOUND_TEXT[locale];
  return `<!doctype html><html lang="${HTML_LANG[locale]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${t.title}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1120;color:#e2e8f0;font:16px system-ui,sans-serif;text-align:center}a{color:#93c5fd}</style></head><body><main><p style="font-size:48px;margin:0;color:#94a3b8">404</p><h1 style="font-size:20px">${t.title}</h1><p><a href="${lp(locale, '/')}">${t.home}</a></p></main></body></html>`;
}

const SESSION_PATHS = /^\/(dashboard|apps|billing|account|login|auth)(\/|$)/;

/** Keep tracking params (utm_*, gclid…) when redirecting old URLs. */
function keepTracking(from: URLSearchParams, drop: string[]): string {
  const out = new URLSearchParams();
  for (const [k, v] of from) if (!drop.includes(k)) out.append(k, v);
  const s = out.toString();
  return s ? `?${s}` : '';
}

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Unknown or malformed paths: answer here, before any (cached) page renders.
  if (!isKnownPath(pathname)) {
    return secure(new NextResponse(notFoundHtml(pathname), { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } }));
  }

  // Old query-string URLs from before the pages were split.
  if (pathname === '/' && searchParams.has('store')) {
    const country = searchParams.get('country') ?? 'us';
    const chart = searchParams.get('chart') ?? 'free';
    const to = request.nextUrl.clone();
    to.pathname = chartPath(
      searchParams.get('store') === 'android' ? 'android' : 'ios',
      CHART_COUNTRIES.includes(country) ? country : 'us',
      getChartCategory(searchParams.get('cat') ?? undefined).id,
      isChartType(chart) ? chart : 'free',
    );
    to.search = keepTracking(searchParams, ['store', 'country', 'cat', 'chart', 'all']);
    return secure(NextResponse.redirect(to, 308));
  }
  if (pathname === '/ideas' && searchParams.has('store')) {
    const to = request.nextUrl.clone();
    to.pathname = searchParams.get('store') === 'android' ? '/ideas/google-play' : '/ideas';
    to.search = keepTracking(searchParams, ['store', 'cat', 'all']);
    return secure(NextResponse.redirect(to, 308));
  }

  if (SESSION_PATHS.test(pathname)) return secure(await updateSession(request));
  return NextResponse.next();
}

export const config = {
  // Everything except build assets, images and the payment webhook (no session).
  matcher: ['/((?!_next/|api/webhooks|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff2?|mp4)$).*)'],
};
