import { describe, expect, it } from 'vitest';
import { isKnownPath } from '../src/lib/route-guard';

describe('isKnownPath', () => {
  it.each([
    '/', '/vi', '/ja/', '/top-charts', '/top-charts/app-store', '/top-charts/google-play/japan',
    '/top-charts/app-store/united-states/games/top-free', '/zh/top-charts/app-store/united-states/all/top-paid',
    '/ideas', '/ideas/google-play', '/hi/ideas/app-store/habit-tracker', '/dashboard', '/account/password', '/apps/123', '/login',
    '/auth/callback', '/privacy', '/pricing', '/vi/pricing', '/keyword-rank-checker', '/help', '/vi/help', '/zh/help', '/guides', '/guides/app-store-keyword-field', '/compare', '/compare/astro', '/rising-apps', '/vi/rising-apps', '/ja/rising-apps/app-store', '/zh/rising-apps/opportunities', '/hi/rising-apps/google-play/com.example.app', '/ja/keyword-rank-checker', '/hi/pricing', '/sitemap.xml', '/robots.txt', '/opengraph-image', '/apple-icon', '/fd2a052e634bdda95e9cd2488984fbd4.txt',
  ])('accepts %s', (p) => expect(isKnownPath(p)).toBe(true));

  it.each([
    '/nope', '/guides/nope', '/compare/nope', '/vi/guides', '/compare/astro/x', '/zz', '/zz/top-charts', '/en/ideas', '/vi/dashboard', '/vi/login', '/vi/x',
    '/ideas/app-store/zz123', '/ideas/windows', '/ideas/app-store/habit-tracker/x',
    '/top-charts/x', '/top-charts/APP-STORE', '/top-charts/app-store/mars', '/top-charts/app-store/japan/x',
    '/top-charts/app-store/japan/games/top-x', '/top-charts/app-store/japan/games/top-free/x',
  ])('rejects %s', (p) => expect(isKnownPath(p)).toBe(false));
});
