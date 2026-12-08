import { NextResponse, type NextRequest } from 'next/server';
import { chartPath, getChartCategory, isChartType, CHART_COUNTRIES } from '@aso/shared';
import { updateSession } from '@/lib/supabase/middleware';

/**
 * Only routes that need the session run the Supabase check. Public pages are
 * cached and identical for everyone, so they skip it (cheaper, cacheable).
 * Old query-string URLs from before the pages were split are redirected.
 */
export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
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
    to.search = '';
    to.hash = '';
    return NextResponse.redirect(to, 308);
  }
  if (pathname === '/ideas' && searchParams.size > 0) {
    const to = request.nextUrl.clone();
    to.pathname = searchParams.get('store') === 'android' ? '/ideas/google-play' : '/ideas';
    to.search = '';
    return NextResponse.redirect(to, 308);
  }
  if (pathname === '/' || pathname === '/ideas') return NextResponse.next();
  return updateSession(request);
}

export const config = {
  matcher: ['/', '/ideas', '/dashboard/:path*', '/apps/:path*', '/billing/:path*', '/login', '/auth/:path*'],
};
