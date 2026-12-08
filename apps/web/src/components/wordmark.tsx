import { SITE_NAME } from '@/lib/site';
import { Logo } from './logo';

/** Logo + "AppRank" (+ lighter "Tracker" when there is room). */
export function Wordmark({ logoClassName, showTracker = true }: { logoClassName?: string; showTracker?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 font-extrabold tracking-tight">
      <Logo className={logoClassName} />
      <span>
        {SITE_NAME}
        {showTracker && <span className="ml-1 hidden font-semibold text-muted sm:inline">Tracker</span>}
      </span>
    </span>
  );
}
