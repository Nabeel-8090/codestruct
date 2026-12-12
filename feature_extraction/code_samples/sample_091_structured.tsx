import React, { useMemo, useState } from 'react';

export interface BreadcrumbItem {
  id: string;
  label: string;
  href?: string;
}

export interface BreadcrumbTrailProps {
  items: BreadcrumbItem[];
  maxVisible?: number;
  onNavigate?: (item: BreadcrumbItem) => void;
}

function splitTrail(items: BreadcrumbItem[], maxVisible: number) {
  if (items.length <= maxVisible || maxVisible < 3) {
    return { leading: items, hidden: [] as BreadcrumbItem[], trailing: [] as BreadcrumbItem[] };
  }
  const tailSize = maxVisible - 1;
  return {
    leading: items.slice(0, 1),
    hidden: items.slice(1, items.length - tailSize),
    trailing: items.slice(items.length - tailSize),
  };
}

const TrailLink: React.FC<{ item: BreadcrumbItem; current: boolean; onNavigate?: (item: BreadcrumbItem) => void }> = ({
  item, current, onNavigate,
}) =>
  current || !item.href ? (
    <span aria-current={current ? 'page' : undefined} className="font-medium text-slate-900">{item.label}</span>
  ) : (
    <a href={item.href} onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate(item); } }} className="text-slate-600 hover:underline">
      {item.label}
    </a>
  );

export const BreadcrumbTrail: React.FC<BreadcrumbTrailProps> = ({ items, maxVisible = 4, onNavigate }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { leading, hidden, trailing } = useMemo(() => splitTrail(items, maxVisible), [items, maxVisible]);

  const renderSlice = (slice: BreadcrumbItem[], isTrailing: boolean) =>
    slice.map((item, idx) => {
      const isLast = (isTrailing || (hidden.length === 0 && trailing.length === 0)) && idx === slice.length - 1;
      return (
        <li key={item.id} className="inline-flex items-center gap-1.5">
          <TrailLink item={item} current={isLast} onNavigate={onNavigate} />
          {!isLast && <span aria-hidden="true" className="text-slate-400">/</span>}
        </li>
      );
    });

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 text-sm">
        {renderSlice(leading, false)}
        {hidden.length > 0 && (
          <li className="relative inline-flex items-center gap-1.5">
            <button type="button" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)} className="rounded px-1.5 hover:bg-slate-100">...</button>
            {menuOpen && (
              <ul role="menu" className="absolute left-0 top-full z-10 mt-1 min-w-40 rounded border bg-white py-1 shadow">
                {hidden.map((item) => (
                  <li key={item.id}><a role="menuitem" href={item.href ?? '#'} onClick={(e) => { e.preventDefault(); setMenuOpen(false); onNavigate?.(item); }} className="block px-3 py-1 hover:bg-slate-50">{item.label}</a></li>
                ))}
              </ul>
            )}
            <span aria-hidden="true" className="text-slate-400">/</span>
          </li>
        )}
        {renderSlice(trailing, true)}
      </ol>
    </nav>
  );
};
