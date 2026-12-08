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
  return (
    <>
      {!signedIn && (
        <Link href="/login" className="hidden px-2 text-muted hover:text-text min-[480px]:inline sm:px-3">
          {labels.signIn}
        </Link>
      )}
      <Link href={signedIn ? '/dashboard' : '/login'} className="btn-primary px-3 py-1.5 sm:px-4">
        {signedIn ? labels.dashboard : labels.startFree}
      </Link>
    </>
  );
}
