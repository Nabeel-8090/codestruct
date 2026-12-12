import React, { useEffect, useState } from 'react';

export function SearchAutocomplete(props) {
  const sourceList = props.items || [];
  const limit = props.maxResults || 8;
  const delay = props.debounceMs !== undefined ? props.debounceMs : 180;
  const [text, setText] = useState('');
  const [debouncedText, setDebouncedText] = useState('');
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const [results, setResults] = useState(sourceList.slice(0, limit));

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedText(text);
    }, delay);
    return () => {
      clearTimeout(id);
    };
  }, [text, delay]);

  useEffect(() => {
    const q = debouncedText.trim().toLowerCase();
    const next = [];
    for (let i = 0; i < sourceList.length; i += 1) {
      const entry = sourceList[i];
      const lbl = (entry.label || '').toLowerCase();
      const cat = (entry.category || '').toLowerCase();
      if (!q || lbl.includes(q) || cat.includes(q)) {
        next.push(entry);
        if (next.length >= limit) break;
      }
    }
    setResults(next);
    setCursor(next.length > 0 ? 0 : -1);
  }, [sourceList, debouncedText, limit]);

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
      <input
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-controls="search-results-menu"
        value={text}
        placeholder={props.placeholder || 'Search...'}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            setOpen(true);
            return;
          }
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (results.length > 0) {
              setCursor((c) => (c + 1 >= results.length ? 0 : c + 1));
            }
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (results.length > 0) {
              setCursor((c) => (c - 1 < 0 ? results.length - 1 : c - 1));
            }
          } else if (e.key === 'Enter') {
            if (open && cursor >= 0 && cursor < results.length) {
              e.preventDefault();
              const chosen = results[cursor];
              setText(chosen.label);
              setOpen(false);
              setCursor(-1);
              if (props.onSelect) {
                props.onSelect(chosen);
              }
            }
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '9px 12px',
          borderRadius: '8px',
          border: '1px solid #d1d5db',
          fontSize: '14px',
        }}
      />
      {open ? (
        <ul
          id="search-results-menu"
          role="listbox"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            margin: '4px 0 0',
            padding: 0,
            listStyle: 'none',
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            maxHeight: '260px',
            overflowY: 'auto',
            zIndex: 30,
          }}
        >
          {results.length === 0 ? (
            <li style={{ padding: '10px 12px', fontSize: '13px', color: '#6b7280' }}>No matching results</li>
          ) : (
            results.map((item, idx) => {
              const q = debouncedText.trim();
              const rawLabel = item.label || '';
              const matchPos = q ? rawLabel.toLowerCase().indexOf(q.toLowerCase()) : -1;
              return (
                <li
                  key={item.id || idx}
                  role="option"
                  aria-selected={idx === cursor}
                  onMouseEnter={() => setCursor(idx)}
                  onMouseDown={(ev) => {
                    ev.preventDefault();
                    setText(item.label);
                    setOpen(false);
                    setCursor(-1);
                    if (props.onSelect) {
                      props.onSelect(item);
                    }
                  }}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    cursor: 'pointer',
                    backgroundColor: idx === cursor ? '#eff6ff' : '#ffffff',
                    color: '#111827',
                    borderBottom: '1px solid #f3f4f6',
                  }}
                >
                  <span>
                    {matchPos !== -1 ? (
                      <>
                        {rawLabel.slice(0, matchPos)}
                        <mark style={{ backgroundColor: '#fde68a', color: '#111827', padding: '0 2px', borderRadius: '2px' }}>
                          {rawLabel.slice(matchPos, matchPos + q.length)}
                        </mark>
                        {rawLabel.slice(matchPos + q.length)}
                      </>
                    ) : (
                      rawLabel
                    )}
                  </span>
                  {item.category ? <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.category}</span> : null}
                </li>
              );
            })
          )}
        </ul>
      ) : null}
    </div>
  );
}
