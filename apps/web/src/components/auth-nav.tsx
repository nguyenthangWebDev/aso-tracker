'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

/**
 * Public pages are cached and identical for everyone, so the signed-in state
 * is decided in the browser: Supabase keeps the session in `sb-<ref>-auth-token`
 * cookies. A stale cookie only changes a link — /dashboard is still guarded by
 * the middleware, and /login sends signed-in users on to the dashboard.
 */
function hasSessionCookie(): boolean {
  return /(?:^|;\s*)sb-[^=]+-auth-token(?:\.\d+)?=/.test(document.cookie);
}

export function useSignedIn(): boolean {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => setSignedIn(hasSessionCookie()), []);
  return signedIn;
}

export function AuthNav({ labels }: { labels: { signIn: string; startFree: string; dashboard: string } }) {
  const signedIn = useSignedIn();
  if (signedIn) {
    return (
      <Link href="/dashboard" className="btn-primary min-h-10 px-3 sm:px-4">
        {labels.dashboard}
      </Link>
    );
  }
  return (
    <>
      <Link href="/login" className="btn-ghost hidden min-h-10 px-3 whitespace-nowrap min-[360px]:inline-flex">
        {labels.signIn}
      </Link>
      <Link href="/login" className="btn-primary hidden min-h-10 px-4 whitespace-nowrap xl:inline-flex">
        {labels.startFree}
      </Link>
    </>
  );
}
