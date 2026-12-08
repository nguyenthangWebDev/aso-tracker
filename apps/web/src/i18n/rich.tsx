import { Fragment, type ReactNode } from 'react';

/** 'I agree to the {terms}.' + { terms: <Link/> } → nodes with the element in place. */
export function rich(template: string, parts: Record<string, ReactNode>): ReactNode {
  return template.split(/(\{\w+\})/).map((seg, i) => {
    const key = /^\{(\w+)\}$/.exec(seg)?.[1];
    return key && key in parts ? <Fragment key={i}>{parts[key]}</Fragment> : seg;
  });
}
