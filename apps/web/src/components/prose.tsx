import Link from 'next/link';
import { Fragment } from 'react';
import { parseInline, slugifyHeading, type Block } from '@/lib/prose';
import { IconBulb } from './icons';

export function InlineText({ text, nofollow = false }: { text: string; nofollow?: boolean }) {
  return (
    <>
      {parseInline(text).map((x, i) => {
        if (x.t === 'b') return <strong key={i} className="font-semibold text-text">{x.v}</strong>;
        if (x.t === 'code') return <code key={i} className="rounded bg-surface-2 px-1.5 py-0.5 text-[0.9em] text-text">{x.v}</code>;
        if (x.t === 'a')
          return x.external ? (
            <a key={i} href={x.href} target="_blank" rel={`noopener noreferrer${nofollow ? ' nofollow' : ''}`} className="text-accent-text underline underline-offset-2 hover:text-text">
              {x.v}
            </a>
          ) : (
            <Link key={i} href={x.href} className="text-accent-text underline underline-offset-2 hover:text-text">
              {x.v}
            </Link>
          );
        return <Fragment key={i}>{x.v}</Fragment>;
      })}
    </>
  );
}

/** Long-form content (guides, comparisons). h2s get ids for the table of contents. */
export function Prose({ blocks, nofollow = false }: { blocks: readonly Block[]; nofollow?: boolean }) {
  const T = ({ s }: { s: string }) => <InlineText text={s} nofollow={nofollow} />;
  return (
    <div className="space-y-5 text-[1.0625rem] leading-relaxed text-muted">
      {blocks.map((b, i) => {
        if ('h2' in b)
          return (
            <h2 key={i} id={slugifyHeading(b.h2)} className="scroll-mt-24 pt-6 text-2xl font-semibold tracking-tight text-text">
              <T s={b.h2} />
            </h2>
          );
        if ('h3' in b)
          return (
            <h3 key={i} className="pt-2 text-lg font-semibold text-text">
              <T s={b.h3} />
            </h3>
          );
        if ('p' in b) return <p key={i}><T s={b.p} /></p>;
        if ('ul' in b)
          return (
            <ul key={i} className="list-disc space-y-2 pl-6 marker:text-faint">
              {b.ul.map((li, j) => <li key={j}><T s={li} /></li>)}
            </ul>
          );
        if ('ol' in b)
          return (
            <ol key={i} className="list-decimal space-y-2 pl-6 marker:text-faint">
              {b.ol.map((li, j) => <li key={j}><T s={li} /></li>)}
            </ol>
          );
        if ('tip' in b)
          return (
            <aside key={i} className="flex gap-3 rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-base text-text">
              <IconBulb className="mt-1 shrink-0 text-accent-text" />
              <p><T s={b.tip} /></p>
            </aside>
          );
        return (
          <div key={i} className="card overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="bg-surface-2 text-xs text-muted">
                <tr>{b.table.head.map((h, j) => <th key={j} scope="col" className="px-4 py-2.5 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {b.table.rows.map((r, j) => (
                  <tr key={j} className="border-t border-border">
                    {r.map((c, k) =>
                      k === 0 ? (
                        <th key={k} scope="row" className="px-4 py-2.5 font-medium text-text"><T s={c} /></th>
                      ) : (
                        <td key={k} className="px-4 py-2.5"><T s={c} /></td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
