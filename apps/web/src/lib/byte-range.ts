// HTTP Range for static videos. Workers Static Assets answers 200 with the whole file and
// Safari (iOS/macOS) will not play <video> without 206 responses, so worker.ts slices /videos/*.

export type ByteRange = { start: number; end: number };

/**
 * Parse a single-range `Range` header against a file of `size` bytes.
 * null → ignore the header (absent, not bytes, or several ranges) and send the whole file;
 * 'unsatisfiable' → answer 416.
 */
export function parseRange(header: string | null, size: number): ByteRange | 'unsatisfiable' | null {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m) return null;
  const [, a = '', b = ''] = m;
  if (a === '' && b === '') return null;
  let start: number;
  let end: number;
  if (a === '') {
    const suffix = Number(b);
    if (suffix === 0) return 'unsatisfiable';
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(a);
    end = b === '' ? size - 1 : Math.min(Number(b), size - 1);
  }
  if (start >= size || start > end) return 'unsatisfiable';
  return { start, end };
}
