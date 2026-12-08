// Tiny rank sparkline (server-renderable SVG). Rank 1 is drawn at the top.
// Gaps (null) break the line. Decorative: callers provide text alternatives.

export function Sparkline({
  values,
  width = 96,
  height = 28,
  color = '#338ced',
  className = '',
}: {
  values: ReadonlyArray<number | null>;
  width?: number;
  height?: number;
  color?: string;
  className?: string;
}) {
  const nums = values.filter((v): v is number => v !== null);
  if (nums.length === 0) {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden="true">
        <line x1="0" x2={width} y1={height / 2} y2={height / 2} stroke="#2a3750" strokeDasharray="3 3" />
      </svg>
    );
  }
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const pad = 3;
  const n = values.length - 1;
  // a single point sits in the middle
  const x = (i: number) => (n === 0 ? width / 2 : pad + (i / n) * (width - pad * 2));
  // best (lowest) rank at the top
  const y = (v: number) => (max === min ? height / 2 : pad + ((v - min) / (max - min)) * (height - pad * 2));

  const segments: string[] = [];
  let current = '';
  values.forEach((v, i) => {
    if (v === null) {
      if (current) segments.push(current);
      current = '';
      return;
    }
    current += `${current ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
  });
  if (current) segments.push(current);

  let lastIdx = -1;
  for (let i = values.length - 1; i >= 0; i--) if (values[i] !== null) { lastIdx = i; break; }
  const last = values[lastIdx] as number;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden="true">
      {segments.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <circle cx={x(lastIdx)} cy={y(last)} r={2.5} fill={color} />
    </svg>
  );
}
