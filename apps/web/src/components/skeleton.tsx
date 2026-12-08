export function Bone({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-surface-2/70 ${className}`} />;
}

/** Shell-shaped placeholder while a signed-in page loads (keeps layout stable). */
export function PageSkeleton({ table = false, label }: { table?: boolean; /** e.g. "Loading…" (localized) */ label: string }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]" aria-busy="true" aria-label={label.replace(/[.…]+$/, '')}>
      <aside className="hidden h-screen flex-col gap-3 border-r border-border bg-surface/40 px-3 py-4 lg:flex">
        <Bone className="mb-4 h-7 w-36" />
        <Bone className="h-8" />
        <Bone className="h-8" />
        <Bone className="mt-6 h-4 w-20" />
        <Bone className="h-8" />
        <Bone className="h-8" />
      </aside>
      <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
        <Bone className="h-8 w-56" />
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Bone key={i} className="h-24" />
          ))}
        </div>
        <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <Bone className="h-80" />
            {table && <Bone className="h-96" />}
          </div>
          <div className="space-y-6">
            <Bone className="h-64" />
            <Bone className="h-48" />
          </div>
        </div>
      </main>
      <span className="sr-only" role="status">
        {label}
      </span>
    </div>
  );
}
