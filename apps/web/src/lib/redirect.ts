/**
 * Only allow same-site relative redirects ("/apps/x?k=1#chart").
 * Browsers strip tab/CR/LF and treat "\" like "/", so "/\t/evil.com" or "/\evil.com"
 * would otherwise become a protocol-relative URL to another host. We reject any
 * control character or backslash, then parse and keep only path + query + hash.
 */
export function safeNextPath(next: string | null | undefined, fallback = '/dashboard'): string {
  if (!next || !next.startsWith('/') || /[\x00-\x1f\x7f\\]/.test(next)) return fallback;
  let url: URL;
  try {
    url = new URL(next, 'http://same.invalid');
  } catch {
    return fallback;
  }
  if (url.origin !== 'http://same.invalid') return fallback;
  // Validate the normalized result too: "/..//evil.com" normalizes to "//evil.com".
  const out = url.pathname + url.search + url.hash;
  return out.startsWith('/') && !out.startsWith('//') ? out : fallback;
}
