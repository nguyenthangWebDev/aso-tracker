'use client';

import { useEffect } from 'react';

/** The root layout is shared and cached, so pages in other languages set <html lang> here. */
export function SetHtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = prev;
    };
  }, [lang]);
  return null;
}
