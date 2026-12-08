'use client';

import { useEffect } from 'react';

/** The root layout is shared and cached, so pages in other languages set <html lang> here. */
export function SetHtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    // Reading a localized page = language preference; the signed-in app pages
    // (/login, /dashboard…) have no URL prefix and use this cookie.
    const locale = lang.slice(0, 2);
    document.cookie = `lang=${locale}; path=/; max-age=31536000; samesite=lax`;
    const prev = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = prev;
    };
  }, [lang]);
  return null;
}
