export function Logo({ className = 'h-6 w-6' }: { className?: string }) {
  // Rising bars + a dot: "rank going up".
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="2" y="14" width="4" height="8" rx="1.5" fill="#338ced" opacity="0.55" />
      <rect x="10" y="9" width="4" height="13" rx="1.5" fill="#338ced" opacity="0.8" />
      <rect x="18" y="4" width="4" height="18" rx="1.5" fill="#338ced" />
      <circle cx="20" cy="1.8" r="1.6" fill="#00a888" />
    </svg>
  );
}
