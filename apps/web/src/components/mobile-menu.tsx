'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { useSignedIn } from './auth-nav';
import { IconClose, IconMenu } from './icons';

export type MenuLink = { href: string; label: string; current?: boolean };

/**
 * Small-screen navigation: a "Menu" button that opens the full link list
 * under the header. Escape or a link click closes it and returns focus.
 * The desktop nav in the header holds the same links as real <a>s for crawlers.
 */
export function MobileMenu({
  links,
  labels,
}: {
  links: MenuLink[];
  labels: { menu: string; close: string; startFree: string; dashboard: string; primary: string };
}) {
  const [open, setOpen] = useState(false);
  const signedIn = useSignedIn();
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="btn-ghost min-h-10 px-3"
      >
        {open ? <IconClose /> : <IconMenu />}
        <span className="hidden min-[400px]:inline">{open ? labels.close : labels.menu}</span>
        <span className="sr-only min-[400px]:hidden">{open ? labels.close : labels.menu}</span>
      </button>
      <nav
        id={id}
        aria-label={labels.primary}
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-border bg-bg px-4 pt-2 pb-4 shadow-xl shadow-black/60 sm:px-6"
      >
        <ul className="mx-auto max-w-6xl">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={l.current ? 'page' : undefined}
                onClick={() => setOpen(false)}
                className={`flex min-h-12 items-center border-b border-border/60 text-base font-semibold ${l.current ? 'text-accent-text' : 'text-text'}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mx-auto mt-4 max-w-6xl">
          <Link href={signedIn ? '/dashboard' : '/login'} onClick={() => setOpen(false)} className="btn-primary min-h-12 w-full text-base">
            {signedIn ? labels.dashboard : labels.startFree}
          </Link>
        </div>
      </nav>
    </div>
  );
}
