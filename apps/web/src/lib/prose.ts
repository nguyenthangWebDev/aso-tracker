// Tiny content format for guides and comparison pages (pure, tested).
// Inline markup: **bold**, `code`, [text](/path or https://…). Nothing else — no HTML.

export type Block =
  | { h2: string }
  | { h3: string }
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  | { tip: string }
  | { table: { head: string[]; rows: string[][] } };

export type Inline =
  | { t: 'text'; v: string }
  | { t: 'b'; v: string }
  | { t: 'code'; v: string }
  | { t: 'a'; v: string; href: string; external: boolean };

const TOKEN = /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Only site-relative paths, in-page anchors and https URLs are allowed as links. */
export function safeHref(href: string): string | null {
  if (/^\/(?!\/)/.test(href) || href.startsWith('#')) return href;
  try {
    const u = new URL(href);
    return u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
}

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ t: 'text', v: text.slice(last, i) });
    if (m[1] !== undefined) out.push({ t: 'b', v: m[1] });
    else if (m[2] !== undefined) out.push({ t: 'code', v: m[2] });
    else {
      const href = safeHref(m[4] ?? '');
      out.push(href ? { t: 'a', v: m[3] ?? '', href, external: href.startsWith('https://') } : { t: 'text', v: m[3] ?? '' });
    }
    last = i + m[0].length;
  }
  if (last < text.length) out.push({ t: 'text', v: text.slice(last) });
  return out;
}

/** Plain text (for word counts, JSON-LD and meta descriptions). */
export function plainInline(text: string): string {
  return parseInline(text)
    .map((x) => x.v)
    .join('');
}

export function slugifyHeading(s: string): string {
  return plainInline(s)
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function blockText(b: Block): string[] {
  if ('h2' in b) return [b.h2];
  if ('h3' in b) return [b.h3];
  if ('p' in b) return [b.p];
  if ('tip' in b) return [b.tip];
  if ('ul' in b) return b.ul;
  if ('ol' in b) return b.ol;
  return [...b.table.head, ...b.table.rows.flat()];
}

/** Reading time at ~220 words/minute, at least 1. */
export function readingMinutes(blocks: readonly Block[]): number {
  const words = blocks
    .flatMap(blockText)
    .map(plainInline)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** h2 headings → table of contents entries. */
export function tableOfContents(blocks: readonly Block[]): Array<{ id: string; text: string }> {
  return blocks.flatMap((b) => ('h2' in b ? [{ id: slugifyHeading(b.h2), text: plainInline(b.h2) }] : []));
}
