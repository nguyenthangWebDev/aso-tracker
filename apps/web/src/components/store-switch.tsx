import Link from 'next/link';
import type { PlatformValue } from '@aso/shared';

/** App Store | Google Play segmented links (same page on the other store). */
export function StoreSwitch({ current, hrefs, labels, label }: { current: PlatformValue; hrefs: Record<PlatformValue, string>; labels: Record<PlatformValue, string>; label: string }) {
  return (
    <nav aria-label={label} className="inline-flex self-start rounded-lg border border-border bg-surface p-1">
      {(['ios', 'android'] as const).map((p) => (
        <Link
          key={p}
          href={hrefs[p]}
          aria-current={p === current ? 'page' : undefined}
          className={`rounded-md px-3 py-1.5 text-sm whitespace-nowrap ${p === current ? 'bg-surface-2 font-semibold text-text' : 'text-muted hover:text-text'}`}
        >
          {labels[p]}
        </Link>
      ))}
    </nav>
  );
}
