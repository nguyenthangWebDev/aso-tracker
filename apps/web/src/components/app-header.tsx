import Link from 'next/link';
import { BETA } from '@aso/shared';
import { SITE_NAME } from '@/lib/site';
import { signOut } from '@/app/login/actions';
import { Logo } from './logo';

/** Header for signed-in pages. */
export function AppHeader({ email, planName }: { email: string; planName: string }) {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <Logo /> {SITE_NAME}
          </Link>
          <nav className="hidden gap-5 text-sm text-muted sm:flex">
            <Link href="/dashboard" className="hover:text-text">Apps</Link>
            <Link href="/#top-charts" className="hover:text-text">Top charts</Link>
            {!BETA && <Link href="/billing" className="hover:text-text">Billing</Link>}
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/billing" className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted hover:text-text">
            {BETA && planName === 'Free beta' ? 'Beta' : planName}
          </Link>
          <span className="hidden text-muted md:inline">{email}</span>
          <form action={signOut}>
            <button className="text-muted hover:text-text">Sign out</button>
          </form>
        </div>
      </div>
    </header>
  );
}
