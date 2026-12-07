// Keyword normalization: trim, collapse whitespace, lowercase.

export const MAX_KEYWORD_LENGTH = 100;

export function normalizeKeyword(raw: string): string {
  return raw.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Parse a textarea (one keyword per line, commas also accepted) into a list of
 * unique normalized keywords. Empty and over-long entries are dropped.
 */
export function parseKeywordList(text: string): { keywords: string[]; rejected: string[] } {
  const seen = new Set<string>();
  const keywords: string[] = [];
  const rejected: string[] = [];
  for (const part of text.split(/[\n\r,]+/)) {
    const k = normalizeKeyword(part);
    if (!k) continue;
    if (k.length > MAX_KEYWORD_LENGTH) {
      rejected.push(k);
      continue;
    }
    if (seen.has(k)) continue;
    seen.add(k);
    keywords.push(k);
  }
  return { keywords, rejected };
}
