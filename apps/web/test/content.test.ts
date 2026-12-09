import { describe, expect, it } from 'vitest';
import { GUIDES } from '../src/content/guides';
import { COMPETITORS } from '../src/content/compare';
import { COMPARE_SLUGS, GUIDE_SLUGS } from '../src/content/slugs';
import { parseInline, type Block } from '../src/lib/prose';
import { isKnownPath } from '../src/lib/route-guard';

function texts(b: Block): string[] {
  if ('ul' in b) return b.ul;
  if ('ol' in b) return b.ol;
  if ('table' in b) return [...b.table.head, ...b.table.rows.flat()];
  return [Object.values(b)[0] as string];
}

describe('content', () => {
  it('slug lists match the content (route guard depends on them)', () => {
    expect(GUIDES.map((g) => g.slug)).toEqual([...GUIDE_SLUGS]);
    expect(COMPETITORS.map((c) => c.slug)).toEqual([...COMPARE_SLUGS]);
  });

  it('guides are complete and only link to real pages', () => {
    for (const g of GUIDES) {
      expect(g.description.length, g.slug).toBeLessThanOrEqual(170);
      expect(g.title.length, g.slug).toBeLessThanOrEqual(90);
      for (const r of g.related) expect(GUIDE_SLUGS, `${g.slug} related`).toContain(r);
      const links = [...g.body, { p: g.intro }].flatMap(texts).flatMap(parseInline).filter((x) => x.t === 'a');
      for (const l of links) if (l.t === 'a' && !l.external) expect(isKnownPath(l.href.split('#')[0]!), `${g.slug} → ${l.href}`).toBe(true);
    }
  });

  it('every inline link in comparisons is internal and known, or https', () => {
    for (const c of COMPETITORS) {
      const links = c.body.flatMap(texts).flatMap(parseInline).filter((x) => x.t === 'a');
      for (const l of links) if (l.t === 'a' && !l.external) expect(isKnownPath(l.href), `${c.slug} → ${l.href}`).toBe(true);
      expect(c.pricingUrl.startsWith('https://')).toBe(true);
    }
  });
});
