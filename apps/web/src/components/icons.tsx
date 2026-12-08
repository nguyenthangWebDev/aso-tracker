import { ArrowDown, ArrowLeft, ArrowUp, ArrowUpRight, Check, X, type LucideProps } from 'lucide-react';

// One icon set (Lucide, 2px stroke) with two size tokens. Decorative by default.
const sm = { size: 14, strokeWidth: 2.25, 'aria-hidden': true } as const;
const md = { size: 16, strokeWidth: 2, 'aria-hidden': true } as const;

export const IconCheck = (p: LucideProps) => <Check {...md} {...p} />;
export const IconClose = (p: LucideProps) => <X {...md} {...p} />;
export const IconExternal = (p: LucideProps) => <ArrowUpRight {...sm} {...p} />;
export const IconBack = (p: LucideProps) => <ArrowLeft {...md} {...p} />;

/** Rank change: arrow icon + amount, with screen-reader text (not color alone). */
export function Delta({ by, up, className = '' }: { by: number; up: boolean; className?: string }) {
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span className={`inline-flex items-center gap-0.5 tabular-nums ${up ? 'text-up' : 'text-down'} ${className}`}>
      <Icon {...sm} />
      <span className="sr-only">{up ? 'up' : 'down'} </span>
      {by}
    </span>
  );
}
