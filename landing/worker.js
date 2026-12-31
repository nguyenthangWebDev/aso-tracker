// "/" picks a language from the visitor's Accept-Language header (default: English).
// Every other path is served straight from the static assets.
const SUPPORTED = ['vi', 'en', 'ja', 'ko', 'hi'];

export function pickLang(header) {
  const prefs = String(header || '')
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      return { lang: tag.trim().toLowerCase().split('-')[0], q: q ? parseFloat(q.slice(2)) : 1 };
    })
    .filter((p) => p.lang && p.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const p of prefs) if (SUPPORTED.includes(p.lang)) return p.lang;
  return 'en';
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/') {
      const lang = pickLang(request.headers.get('accept-language'));
      return new Response(null, {
        status: 302,
        headers: { location: `/${lang}/${url.search}`, vary: 'Accept-Language', 'cache-control': 'no-store' },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
