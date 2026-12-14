// Pure path validation, run in middleware BEFORE any page renders. Public pages
// are ISR: without this, every made-up URL would render and be stored in KV as
// its own 404 — an easy way to burn CPU and the daily KV write quota.
import {
  IDEA_SEEDS,
  chartCategoryFromSlug,
  chartCountryFromSlug,
  chartTypeFromSlug,
  ideaSlug,
  storeFromSlug,
} from '@aso/shared';
import { PREFIXED_LOCALES } from '../i18n/config';
import { COMPARE_SLUGS, GUIDE_SLUGS } from '../content/slugs';

const IDEA_SLUGS = new Set(IDEA_SEEDS.map((s) => ideaSlug(s.keyword)));

/** First path segments served at the root (English) — everything else is 404 unless it's a locale. */
const ROOT_SEGMENTS = new Set([
  '',
  'top-charts',
  'ideas',
  'dashboard',
  'apps',
  'billing',
  'account',
  'login',
  'auth',
  'privacy',
  'terms',
  'pricing',
  'help',
  'keyword-rank-checker',
  'guides',
  'rising-apps',
  'compare',
  'robots.txt',
  'sitemap.xml',
  'opengraph-image',
  'icon.svg',
  'apple-icon',
  'favicon.ico',
  'fd2a052e634bdda95e9cd2488984fbd4.txt', // IndexNow key (scripts/indexnow.mjs)
]);
/** Under /vi, /zh… only the localized public pages exist. */
const LOCALIZED_SEGMENTS = new Set(['', 'top-charts', 'ideas', 'pricing', 'keyword-rank-checker', 'help', 'rising-apps']);

function validTopCharts(rest: string[]): boolean {
  const [store, country, category, chart, ...extra] = rest;
  if (extra.length > 0) return false;
  if (store !== undefined && !storeFromSlug(store)) return false;
  if (country !== undefined && !chartCountryFromSlug(country)) return false;
  if (category !== undefined && !chartCategoryFromSlug(category)) return false;
  if (chart !== undefined && !chartTypeFromSlug(chart)) return false;
  return true;
}

function validIdeas(rest: string[]): boolean {
  const [store, slug, ...extra] = rest;
  if (extra.length > 0) return false;
  if (store !== undefined && !storeFromSlug(store)) return false;
  if (slug !== undefined && !IDEA_SLUGS.has(slug)) return false;
  return true;
}

/** "/x" or "/x/<known slug>". */
function oneOf(rest: string[], slugs: readonly string[]): boolean {
  return rest.length === 0 || (rest.length === 1 && slugs.includes(rest[0]!));
}

/** false → answer 404 straight from middleware. */
export function isKnownPath(pathname: string): boolean {
  // Trailing slashes are normalized by Next (308) — validate without them.
  const parts = pathname.replace(/\/+$/, '').split('/').slice(1);
  let segs = parts;
  let localized = false;
  if (segs[0] && (PREFIXED_LOCALES as readonly string[]).includes(segs[0])) {
    segs = segs.slice(1);
    localized = true;
  }
  const [first = '', ...rest] = segs;
  if (!(localized ? LOCALIZED_SEGMENTS : ROOT_SEGMENTS).has(first)) return false;
  if (first === 'top-charts') return validTopCharts(rest);
  if (first === 'ideas') return validIdeas(rest);
  if (first === 'guides') return oneOf(rest, GUIDE_SLUGS);
  if (first === 'compare') return oneOf(rest, COMPARE_SLUGS);
  if (first === '') return rest.length === 0;
  return true; // app routes (dashboard, apps/…, auth/…) are dynamic and validate themselves
}
