'use client';

import { useEffect, useRef } from 'react';

/** Cloudflare Turnstile (bot check) for the auth forms. Renders nothing when no site key is configured. */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | null = null;
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')));
    s.onerror = () => {
      loading = null;
      reject(new Error('turnstile'));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/** `resetKey`: change it to get a fresh token (tokens are single-use) when the form is submitted without a reset. */
export function Turnstile({ resetKey = 0 }: { resetKey?: number } = {}) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: TurnstileApi; id: string } | null>(null);
  useEffect(() => {
    if (resetKey > 0 && widget.current) widget.current.api.reset(widget.current.id);
  }, [resetKey]);
  useEffect(() => {
    const el = box.current;
    if (!TURNSTILE_SITE_KEY || !el) return;
    let id: string | null = null;
    let api: TurnstileApi | null = null;
    let cancelled = false;
    // Tokens are single-use: React resets the form after every action, so fetch a fresh one then.
    const form = el.closest('form');
    const onReset = () => setTimeout(() => id && api?.reset(id), 0);
    form?.addEventListener('reset', onReset);
    loadTurnstile()
      .then((t) => {
        if (cancelled) return;
        api = t;
        id = t.render(el, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: 'dark',
          size: 'flexible',
          'response-field-name': 'cf-turnstile-response',
        });
        widget.current = { api: t, id };
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      form?.removeEventListener('reset', onReset);
      widget.current = null;
      if (id) api?.remove(id);
    };
  }, []);
  if (!TURNSTILE_SITE_KEY) return null;
  return <div ref={box} className="min-h-[65px]" />;
}
