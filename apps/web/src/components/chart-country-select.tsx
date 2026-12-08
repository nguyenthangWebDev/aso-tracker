'use client';

import { useRouter } from 'next/navigation';

export function ChartCountrySelect({
  value,
  options,
  label = 'Country',
}: {
  value: string;
  label?: string;
  options: Array<{ code: string; label: string; href: string }>;
}) {
  const router = useRouter();
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => {
        const o = options.find((x) => x.code === e.target.value);
        if (o) router.push(o.href, { scroll: false });
      }}
      className="input w-auto py-1.5 pr-8"
    >
      {options.map((o) => (
        <option key={o.code} value={o.code}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
