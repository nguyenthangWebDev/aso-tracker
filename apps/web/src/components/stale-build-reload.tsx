'use client';

import { useEffect } from 'react';

/**
 * A deploy replaces the hashed files in /_next/static, so a tab opened before it points at files that are gone
 * (404, or the HTML 404 page served as CSS). Reload once to pick up the new build; the sessionStorage flag stops loops.
 */
export function StaleBuildReload() {
  useEffect(() => {
    const KEY = 'stale-build-reload';
    const reload = () => {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, String(Date.now()));
      window.location.reload();
    };
    // A page that loaded fine clears the flag after a while, so a later deploy can trigger a reload again.
    const clear = window.setTimeout(() => sessionStorage.removeItem(KEY), 30_000);
    const onError = (e: Event) => {
      const t = e.target as { src?: string; href?: string } | null;
      const url = t?.src ?? t?.href ?? '';
      if (url.includes('/_next/static/')) reload();
    };
    const onRejection = (e: PromiseRejectionEvent) => {
      const msg = String((e.reason as { message?: string } | undefined)?.message ?? e.reason ?? '');
      if (/ChunkLoadError|Loading chunk|Failed to find Server Action|Failed to fetch dynamically imported module/i.test(msg)) reload();
    };
    window.addEventListener('error', onError, true); // resource errors do not bubble: capture phase
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.clearTimeout(clear);
      window.removeEventListener('error', onError, true);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);
  return null;
}
