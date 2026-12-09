import { describe, expect, it } from 'vitest';
import { parseInline, plainInline, readingMinutes, safeHref, slugifyHeading, tableOfContents } from '../src/lib/prose';

describe('parseInline', () => {
  it('parses bold, code and links in order', () => {
    expect(parseInline('Use **30** chars in `name`, see [guide](/guides/x).')).toEqual([
      { t: 'text', v: 'Use ' },
      { t: 'b', v: '30' },
      { t: 'text', v: ' chars in ' },
      { t: 'code', v: 'name' },
      { t: 'text', v: ', see ' },
      { t: 'a', v: 'guide', href: '/guides/x', external: false },
      { t: 'text', v: '.' },
    ]);
  });
  it('marks https links external and drops unsafe ones to text', () => {
    expect(parseInline('[a](https://example.com/p)')).toEqual([{ t: 'a', v: 'a', href: 'https://example.com/p', external: true }]);
    expect(parseInline('[x](javascript:alert(1))')[0]).toEqual({ t: 'text', v: 'x' });
    expect(safeHref('//evil.com')).toBeNull();
    expect(safeHref('http://example.com')).toBeNull();
    expect(safeHref('#faq')).toBe('#faq');
  });
  it('plain text and slugs', () => {
    expect(plainInline('A **b** [c](/d)')).toBe('A b c');
    expect(slugifyHeading('Why your **rank** dropped: 9 causes')).toBe('why-your-rank-dropped-9-causes');
    expect(slugifyHeading('Apple’s keyword field')).toBe('apples-keyword-field');
  });
});

describe('readingMinutes / tableOfContents', () => {
  it('counts words and lists h2s', () => {
    const words = Array.from({ length: 440 }, () => 'word').join(' ');
    const blocks = [{ h2: 'One' }, { p: words }, { h3: 'Sub' }, { h2: 'Two **x**' }];
    expect(readingMinutes(blocks)).toBe(2);
    expect(readingMinutes([{ p: 'hi' }])).toBe(1);
    expect(tableOfContents(blocks)).toEqual([
      { id: 'one', text: 'One' },
      { id: 'two-x', text: 'Two x' },
    ]);
  });
});
