import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';
import { createClient } from '@/lib/supabase/server';
import { Logo } from './logo';

export async function isSignedIn(): Promise<boolean> {
  try {
    const { data } = await (await createClient()).auth.getUser();
    return Boolean(data.user);
  } catch {
    return false;
  }
}

/** Public header: sticky, frosted, same on every public page. */
export function SiteHeader({ signedIn, active }: { signedIn: boolean; active?: 'ideas' | 'home' | 'charts' }) {
  const link = (href: string, label: string, isActive = false) => (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={`hidden md:inline ${isActive ? 'text-text' : 'text-muted hover:text-text'}`}
    >
      {label}
    </Link>
  );
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-bg/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold whitespace-nowrap">
          <Logo /> {SITE_NAME}
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-1 text-sm whitespace-nowrap sm:gap-5">
          {link('/#features', 'Features')}
          {link('/ideas', 'App ideas', active === 'ideas')}
          {link('/top-charts', 'Top charts', active === 'charts')}
          {link('/#faq', 'FAQ')}
          <Link href="/ideas" className={`hidden px-2 min-[400px]:inline md:hidden ${active === 'ideas' ? 'text-text' : 'text-muted'}`}>
            Ideas
          </Link>
          {!signedIn && (
            <Link href="/login" className="px-2 text-muted hover:text-text sm:px-3">
              Sign in
            </Link>
          )}
          <Link href={signedIn ? '/dashboard' : '/login'} className="btn-primary px-3 py-1.5 sm:px-4">
            {signedIn ? 'Dashboard' : 'Start free'}
          </Link>
        </nav>
      </div>
    </header>
  );
}
