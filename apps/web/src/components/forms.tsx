'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import type { ActionState } from '@/lib/action-state';
import { IconClose, IconSpinner } from './icons';

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;

/** A <form> bound to a server action that shows its success / error message. */
export function ActionForm({
  action,
  children,
  className,
  id,
  resetOnSuccess = true,
  upgradeLabel,
  keep,
}: {
  action: Action;
  children: ReactNode;
  className?: string;
  id?: string;
  resetOnSuccess?: boolean;
  /** Text of the "Upgrade to Pro" link shown next to plan-limit errors (localized by the page). */
  upgradeLabel: string;
  /** Field names whose values survive a failed submit (React 19 clears uncontrolled inputs after every action). */
  keep?: string[];
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  const saved = useRef<Record<string, string>>({});
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  // Runs after React's post-action form reset: put the kept values back on errors.
  useEffect(() => {
    if (!keep || !state || state.ok) return;
    for (const name of keep) {
      const el = ref.current?.elements.namedItem(name);
      if (el instanceof HTMLInputElement && saved.current[name] !== undefined) el.value = saved.current[name];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  return (
    <form
      ref={ref}
      action={formAction}
      className={className}
      id={id}
      onSubmit={(e) => {
        if (!keep) return;
        const fd = new FormData(e.currentTarget);
        saved.current = Object.fromEntries(keep.map((k) => [k, String(fd.get(k) ?? '')]));
      }}
    >
      {children}
      <FormMessage state={state} upgradeLabel={upgradeLabel} />
    </form>
  );
}

export function FormMessage({ state, upgradeLabel }: { state: ActionState; upgradeLabel: string }) {
  if (!state) return null;
  return (
    <p role="status" className={`mt-2 text-sm ${state.ok ? 'text-up' : 'text-down'}`}>
      {state.message}{' '}
      {state.upgrade && (
        <Link href="/billing" className="font-medium text-accent-text underline underline-offset-2">
          {upgradeLabel}
        </Link>
      )}
    </p>
  );
}

export function SubmitButton({
  children,
  pendingText,
  className = 'btn-primary',
}: {
  children: ReactNode;
  /** Shown with a spinner while the form submits (localized by the page). */
  pendingText: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={className}>
      {pending ? (
        <>
          <IconSpinner className="animate-spin" /> {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

/** Small delete button that asks for confirmation. */
export function ConfirmButton({ label, confirmText, icon = false }: { label: string; confirmText: string; icon?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-danger"
      aria-label={icon ? label : undefined}
      title={icon ? label : undefined}
      onClick={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
    >
      {pending ? '…' : icon ? <IconClose /> : label}
    </button>
  );
}
