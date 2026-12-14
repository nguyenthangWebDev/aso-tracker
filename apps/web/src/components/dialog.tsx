'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { IconClose } from './icons';

/**
 * A button that opens a modal <dialog> holding a form (add keywords, add a
 * competitor…), so the page behind stays visible. Native <dialog>: Escape
 * closes it and focus returns to the opening button. `defaultOpen` opens it
 * on load (e.g. /dashboard?add=<link>).
 */
export function DialogButton({
  label,
  title,
  closeLabel,
  children,
  className = 'btn-primary',
  icon,
  defaultOpen = false,
}: {
  label: ReactNode;
  title: string;
  closeLabel: string;
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
  defaultOpen?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (defaultOpen && ref.current && !ref.current.open) ref.current.showModal();
  }, [defaultOpen]);

  const close = () => {
    ref.current?.close();
    opener.current?.focus();
  };

  return (
    <>
      <button ref={opener} type="button" className={className} onClick={() => ref.current?.showModal()}>
        {icon}
        {label}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        onClick={(e) => {
          // Click on the backdrop (outside the panel) closes.
          if (e.target === ref.current) close();
        }}
        className="m-auto w-[min(32rem,calc(100%-1.5rem))] rounded-2xl border border-border-strong bg-surface p-0 text-text shadow-2xl shadow-black/60 backdrop:bg-[#050912c0]"
      >
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            <button type="button" onClick={close} className="-mt-1 -mr-1 rounded-md p-2 text-muted hover:bg-surface-2 hover:text-text" aria-label={closeLabel}>
              <IconClose />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
