import Link from 'next/link';
import { siteUrl } from '@/lib/site';

export function Breadcrumbs({ items, label = 'Breadcrumb' }: { items: Array<{ name: string; href: string }>; label?: string }) {
  const json = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${siteUrl()}${it.href}` })),
  };
  return (
    <nav aria-label={label} className="text-sm text-faint">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={`${i}-${it.href}`} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === items.length - 1 ? (
              <span aria-current="page" className="text-muted">
                {it.name}
              </span>
            ) : (
              <Link href={it.href} className="hover:text-text">
                {it.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, '\\u003c') }} />
    </nav>
  );
}
