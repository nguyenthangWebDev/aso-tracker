import Link from 'next/link';
import { BETA } from '@aso/shared';
import { SITE_NAME } from '@/lib/site';
import { Logo } from './logo';

export function SiteFooter() {
  return (
    <footer className="border-t border-border py-8 text-sm text-faint">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6">
            <Link href="/" className="flex items-center gap-2">
              <Logo className="h-5 w-5" /> {SITE_NAME}
            </Link>
            <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/ideas" className="hover:text-text">App ideas</Link>
              <Link href="/#top-charts" className="hover:text-text">Top charts</Link>
              <Link href="/#pricing" className="hover:text-text">{BETA ? 'Free beta' : 'Pricing'}</Link>
              <Link href="/privacy" className="hover:text-text">Privacy</Link>
              <Link href="/terms" className="hover:text-text">Terms</Link>
            </nav>
          </div>
        </footer>
  );
}
