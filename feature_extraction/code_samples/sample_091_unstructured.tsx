import React, { useState } from 'react';

export const BreadcrumbTrail = (props: any) => {
  const [open, setOpen] = useState<boolean>(false);
  const items: any[] = props.items || [];
  const max = props.maxVisible ? props.maxVisible : 4;
  const collapse = items.length > max && max >= 3;
  const head = items.length > 0 ? items[0] : null;
  const mid = collapse ? items.slice(1, items.length - (max - 1)) : [];
  const tail = collapse ? items.slice(items.length - (max - 1)) : items.slice(1);

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 text-sm">
        {head && (
          <li className="inline-flex items-center gap-1.5">
            {items.length === 1 || !head.href ? (
              <span className="font-medium text-slate-900">{head.label}</span>
            ) : (
              <a href={head.href} onClick={(e) => { if (props.onNavigate) { e.preventDefault(); props.onNavigate(head); } }} className="text-slate-600 hover:underline">
                {head.label}
              </a>
            )}
            {items.length > 1 && <span className="text-slate-400">/</span>}
          </li>
        )}
        {collapse && mid.length > 0 && (
          <li className="relative inline-flex items-center gap-1.5">
            <button type="button" onClick={() => setOpen(!open)} className="rounded px-1.5 hover:bg-slate-100">...</button>
            {open && (
              <ul className="absolute left-0 top-full z-10 mt-1 min-w-40 rounded border bg-white py-1 shadow">
                {mid.map((m: any, i: number) => (
                  <li key={m.id || i}>
                    <a href={m.href || '#'} onClick={(e) => { e.preventDefault(); setOpen(false); if (props.onNavigate) props.onNavigate(m); }} className="block px-3 py-1 hover:bg-slate-50">
                      {m.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <span className="text-slate-400">/</span>
          </li>
        )}
        {tail.map((node: any, idx: number) => (
          <li key={node.id || idx} className="inline-flex items-center gap-1.5">
            {idx === tail.length - 1 || !node.href ? (
              <span className="font-medium text-slate-900">{node.label}</span>
            ) : (
              <a href={node.href} onClick={(e) => { if (props.onNavigate) { e.preventDefault(); props.onNavigate(node); } }} className="text-slate-600 hover:underline">
                {node.label}
              </a>
            )}
            {idx < tail.length - 1 && <span className="text-slate-400">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
};
