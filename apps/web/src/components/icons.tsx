import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  Bell,
  Check,
  ChevronDown,
  Globe2,
  LayoutDashboard,
  Loader2,
  Lightbulb,
  LogOut,
  Menu,
  Plus,
  Search,
  Swords,
  Target,
  TrendingUp,
  Trophy,
  X,
  type LucideProps,
  KeyRound,
  CircleHelp,
} from 'lucide-react';

// One icon set (Lucide, 2px stroke) with two size tokens. Decorative by default.
const sm = { size: 14, strokeWidth: 2.25, 'aria-hidden': true } as const;
const md = { size: 16, strokeWidth: 2, 'aria-hidden': true } as const;

export const IconCheck = (p: LucideProps) => <Check {...md} {...p} />;
export const IconClose = (p: LucideProps) => <X {...md} {...p} />;
export const IconExternal = (p: LucideProps) => <ArrowUpRight {...sm} {...p} />;
export const IconBack = (p: LucideProps) => <ArrowLeft {...md} {...p} />;
export const IconLayout = (p: LucideProps) => <LayoutDashboard {...md} {...p} />;
export const IconTrophy = (p: LucideProps) => <Trophy {...md} {...p} />;
export const IconBarChart = (p: LucideProps) => <BarChart3 {...md} {...p} />;
export const IconLogOut = (p: LucideProps) => <LogOut {...md} {...p} />;
export const IconMenu = (p: LucideProps) => <Menu size={20} strokeWidth={2} aria-hidden {...p} />;
export const IconPlus = (p: LucideProps) => <Plus {...sm} {...p} />;
export const IconSearch = (p: LucideProps) => <Search {...md} {...p} />;
export const IconChevronDown = (p: LucideProps) => <ChevronDown {...md} {...p} />;
export const IconBell = (p: LucideProps) => <Bell {...md} {...p} />;
export const IconGlobe = (p: LucideProps) => <Globe2 {...md} {...p} />;
export const IconTarget = (p: LucideProps) => <Target {...md} {...p} />;
export const IconTrend = (p: LucideProps) => <TrendingUp {...md} {...p} />;
export const IconAlert = (p: LucideProps) => <AlertTriangle {...md} {...p} />;
export const IconBulb = (p: LucideProps) => <Lightbulb {...md} {...p} />;
export const IconSpinner = (p: LucideProps) => <Loader2 {...md} {...p} />;
export const IconHelp = (p: LucideProps) => <CircleHelp {...md} {...p} />;
export const IconSwords = (p: LucideProps) => <Swords {...md} {...p} />;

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
export const IconKey = (p: LucideProps) => <KeyRound {...md} {...p} />;
