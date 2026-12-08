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
}: {
  action: Action;
  children: ReactNode;
  className?: string;
  id?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className={className} id={id}>
      {children}
      <FormMessage state={state} />
    </form>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  if (!state) return null;
  return (
    <p role="status" className={`mt-2 text-sm ${state.ok ? 'text-up' : 'text-down'}`}>
      {state.message}{' '}
      {state.upgrade && (
        <Link href="/billing" className="font-medium text-accent-text underline underline-offset-2">
          Upgrade to Pro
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
  pendingText?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={className}>
      {pending ? (
        <>
          <IconSpinner className="animate-spin" /> {pendingText ?? 'Saving…'}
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
