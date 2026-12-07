/* eslint-disable @next/next/no-img-element */
export function AppIcon({ src, name, size = 40 }: { src: string | null; name: string; size?: number }) {
  const style = { width: size, height: size };
  if (!src) {
    return (
      <div
        style={style}
        className="flex shrink-0 items-center justify-center rounded-[22%] bg-surface-2 text-sm font-semibold text-muted"
        aria-hidden="true"
      >
        {name.slice(0, 1).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      style={style}
      loading="lazy"
      referrerPolicy="no-referrer"
      className="shrink-0 rounded-[22%] border border-border object-cover"
    />
  );
}

export function PlatformBadge({ platform }: { platform: 'ios' | 'android' }) {
  return (
    <span className="rounded-md border border-border px-1.5 py-0.5 text-[11px] font-medium text-muted">
      {platform === 'ios' ? 'App Store' : 'Google Play'}
    </span>
  );
}
