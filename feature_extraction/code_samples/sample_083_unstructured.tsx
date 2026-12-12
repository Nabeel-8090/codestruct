import React, { useRef, useState } from 'react';

export const MultiSelectTagCombobox = (props: any) => {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<any>(null);

  const tags: any[] = Array.isArray(props.availableTags) ? props.availableTags : [];
  const selectedIds: any[] = Array.isArray(props.selectedTagIds) ? props.selectedTagIds : [];
  const maxLimit = typeof props.maxSelections === 'number' ? props.maxSelections : 999;

  const picked: any[] = [];
  for (let i = 0; i < tags.length; i++) {
    if (selectedIds.indexOf(tags[i].id) !== -1) {
      picked.push(tags[i]);
    }
  }

  const q = search.trim().toLowerCase();
  const matches: any[] = [];
  let exactMatch = false;
  for (let i = 0; i < tags.length; i++) {
    const lbl = String(tags[i].label || '').toLowerCase();
    if (!q || lbl.indexOf(q) !== -1) {
      matches.push(tags[i]);
    }
    if (q && lbl === q) {
      exactMatch = true;
    }
  }

  const allowCreate = Boolean(props.onCreateTag && q.length > 0 && !exactMatch);
  const totalCount = matches.length + (allowCreate ? 1 : 0);

  const toggleItem = (id: any) => {
    if (selectedIds.indexOf(id) !== -1) {
      const next: any[] = [];
      for (let i = 0; i < selectedIds.length; i++) {
        if (selectedIds[i] !== id) next.push(selectedIds[i]);
      }
      props.onChange(next);
    } else if (selectedIds.length < maxLimit) {
      props.onChange([...selectedIds, id]);
    }
  };

  const handleKey = (e: any) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIdx(totalCount > 0 ? (activeIdx + 1) % totalCount : 0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx(totalCount > 0 ? (activeIdx - 1 + totalCount) % totalCount : 0);
    } else if (e.key === 'Enter') {
      if (open) {
        e.preventDefault();
        if (activeIdx < matches.length) {
          toggleItem(matches[activeIdx].id);
        } else if (allowCreate && selectedIds.length < maxLimit) {
          const item = props.onCreateTag(search.trim());
          props.onChange([...selectedIds, item.id]);
          setSearch('');
          setActiveIdx(0);
        }
      }
    } else if (e.key === 'Backspace') {
      if (!search && selectedIds.length > 0) {
        props.onChange(selectedIds.slice(0, selectedIds.length - 1));
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="tag-combobox">
      <div className="tag-combobox-control" onClick={() => inputRef.current && inputRef.current.focus()}>
        {picked.map((t: any, idx: number) => (
          <span
            key={t.id || idx}
            className={
              t.tone === 'blue'
                ? 'tag-chip tag-tone-blue'
                : t.tone === 'amber'
                  ? 'tag-chip tag-tone-amber'
                  : t.tone === 'emerald'
                    ? 'tag-chip tag-tone-emerald'
                    : 'tag-chip tag-tone-slate'
            }
          >
            <span>{t.label}</span>
            <button type="button" aria-label={'Remove ' + t.label} onClick={() => toggleItem(t.id)}>
              ×
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          value={search}
          placeholder={
            selectedIds.length >= maxLimit
              ? 'Selection limit reached'
              : props.placeholder || 'Search or add tags...'
          }
          onFocus={() => setOpen(true)}
          onChange={(e: any) => {
            setSearch(e.target.value);
            setActiveIdx(0);
            setOpen(true);
          }}
          onKeyDown={handleKey}
        />
      </div>
      {open ? (
        <ul role="listbox" className="tag-combobox-menu">
          {matches.map((t: any, i: number) => (
            <li
              key={t.id || i}
              role="option"
              aria-selected={selectedIds.indexOf(t.id) !== -1}
              className={
                i === activeIdx
                  ? selectedIds.indexOf(t.id) !== -1
                    ? 'combobox-opt combobox-opt-active combobox-opt-picked'
                    : 'combobox-opt combobox-opt-active'
                  : selectedIds.indexOf(t.id) !== -1
                    ? 'combobox-opt combobox-opt-picked'
                    : 'combobox-opt'
              }
              onMouseDown={(e: any) => {
                e.preventDefault();
                toggleItem(t.id);
              }}
            >
              <span>{t.label}</span>
              {selectedIds.indexOf(t.id) !== -1 ? <span className="combobox-check">Selected</span> : null}
            </li>
          ))}
          {allowCreate ? (
            <li
              role="option"
              aria-selected={false}
              className={
                activeIdx === matches.length
                  ? 'combobox-opt combobox-create combobox-opt-active'
                  : 'combobox-opt combobox-create'
              }
              onMouseDown={(e: any) => {
                e.preventDefault();
                if (selectedIds.length < maxLimit) {
                  const created = props.onCreateTag(search.trim());
                  props.onChange([...selectedIds, created.id]);
                  setSearch('');
                  setActiveIdx(0);
                }
              }}
            >
              {'Create "' + search.trim() + '"'}
            </li>
          ) : null}
          {totalCount === 0 ? <li className="combobox-empty">No matching tags</li> : null}
        </ul>
      ) : null}
    </div>
  );
};
