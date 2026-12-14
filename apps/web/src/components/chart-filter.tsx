'use client';

import { useState } from 'react';
import { IconSearch } from './icons';

/**
 * Filters a server-rendered ranked list in place: rows whose name/developer
 * do not match are hidden, so every row keeps its original rank number and
 * the full list stays in the HTML for crawlers.
 */
export function ChartFilter({ listId, labels }: { listId: string; labels: { placeholder: string; label: string; none: string; count: string } }) {
  const [q, setQ] = useState('');
  const [shown, setShown] = useState<number | null>(null);

  function apply(value: string) {
    setQ(value);
    const needle = value.trim().toLowerCase();
    const rows = document.querySelectorAll<HTMLLIElement>(`#${listId} > li[data-q]`);
    let n = 0;
    rows.forEach((li) => {
      const hit = !needle || (li.dataset.q ?? '').includes(needle);
      li.hidden = !hit;
      if (hit) n++;
    });
    setShown(needle ? n : null);
  }

  return (
    <div className="mb-3">
      <label className="relative block">
        <span className="sr-only">{labels.label}</span>
        <IconSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
        <input
          type="search"
          value={q}
          onChange={(e) => apply(e.target.value)}
          placeholder={labels.placeholder}
          className="input min-h-11 pl-9 text-base sm:max-w-sm"
          autoComplete="off"
        />
      </label>
      <p role="status" className="mt-2 text-sm text-muted empty:hidden">
        {shown === null ? '' : shown === 0 ? labels.none : labels.count.replace('{n}', String(shown))}
      </p>
    </div>
  );
}
