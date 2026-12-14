'use client';

import { useState, type ReactNode } from 'react';

/**
 * Two or more panels behind toggle buttons. Every panel is rendered on the
 * server (crawlers and no-JS visitors get all of them); the inactive ones are
 * only hidden in the browser.
 */
export function StoreTabs({ label, tabs, aside }: { label: string; tabs: { id: string; label: string; content: ReactNode }[]; aside?: ReactNode }) {
  const [active, setActive] = useState(tabs[0]?.id);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === active}
              onClick={() => setActive(t.id)}
              className={`min-h-10 rounded-lg border px-3 text-sm font-semibold ${
                t.id === active ? 'border-accent-text/50 bg-primary/15 text-accent-text' : 'border-border text-text hover:bg-surface-2'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {aside}
      </div>
      {tabs.map((t) => (
        <div key={t.id} hidden={t.id !== active}>
          {t.content}
        </div>
      ))}
    </>
  );
}
