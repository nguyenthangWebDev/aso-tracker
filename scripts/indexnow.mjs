#!/usr/bin/env node
// Submit sitemap URLs to IndexNow (Bing, Yandex, Naver, Seznam…).
// Usage: node scripts/indexnow.mjs [pathPrefix…]   e.g. /top-charts /vi/top-charts
// With no prefix, every URL in the sitemap is submitted (after a deploy).
// The key file lives at apps/web/public/<key>.txt (allowed by lib/route-guard.ts).
const SITE = (process.env.SITE_URL || 'https://appranktracker.com').replace(/\/+$/, '');
const KEY = 'fd2a052e634bdda95e9cd2488984fbd4';
const prefixes = process.argv.slice(2);

const res = await fetch(`${SITE}/sitemap.xml`);
if (!res.ok) throw new Error(`sitemap ${res.status}`);
const xml = await res.text();
let urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (prefixes.length) {
  urls = urls.filter((u) => {
    const p = new URL(u).pathname.replace(/^\/(vi|zh|ja|hi)(?=\/|$)/, '') || '/';
    return prefixes.some((x) => p.startsWith(x));
  });
}
console.log(`IndexNow: ${urls.length} URLs`);
const host = new URL(SITE).host;
for (let i = 0; i < urls.length; i += 10000) {
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls.slice(i, i + 10000) }),
  });
  console.log(`batch ${i / 10000 + 1}: HTTP ${r.status}`);
  if (r.status >= 400 && r.status !== 429) process.exitCode = 1;
}
