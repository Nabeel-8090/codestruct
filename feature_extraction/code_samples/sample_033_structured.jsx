import React, { useEffect, useMemo, useState } from 'react';

function useDebouncedValue(value, delayMs) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

function splitMatchSegments(text, query) {
  const trimmed = query.trim();
  if (!trimmed) return [{ text, matched: false }];

  const lowerText = text.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();
  const index = lowerText.indexOf(lowerQuery);
  if (index === -1) return [{ text, matched: false }];

  const before = text.slice(0, index);
  const match = text.slice(index, index + trimmed.length);
  const after = text.slice(index + trimmed.length);

  return [
    before ? { text: before, matched: false } : null,
    { text: match, matched: true },
    after ? { text: after, matched: false } : null,
  ].filter(Boolean);
}

function HighlightedLabel({ text, query }) {
  const segments = useMemo(() => splitMatchSegments(text, query), [text, query]);
  return (
    <span>
      {segments.map((part, idx) =>
        part.matched ? (
          <mark key={idx} style={{ backgroundColor: '#fde68a', color: '#111827', padding: '0 2px', borderRadius: '2px' }}>
            {part.text}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part.text}</React.Fragment>
        )
      )}
    </span>
  );
}

function SuggestionOption({ item, query, isActive, onSelect, onHover }) {
  return (
    <li
      role="option"
      aria-selected={isActive}
      onMouseEnter={onHover}
      onMouseDown={(event) => {
        event.preventDefault();
        onSelect(item);
      }}
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 12px',
        cursor: 'pointer',
        backgroundColor: isActive ? '#eff6ff' : '#ffffff',
        color: '#111827',
        borderBottom: '1px solid #f3f4f6',
      }}
    >
      <HighlightedLabel text={item.label} query={query} />
      {item.category && <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.category}</span>}
    </li>
  );
}

export function SearchAutocomplete({ items = [], placeholder = 'Search...', debounceMs = 180, maxResults = 8, onSelect }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebouncedValue(query, debounceMs);

  const filteredItems = useMemo(() => {
    const normalized = debouncedQuery.trim().toLowerCase();
    const matches = normalized
      ? items.filter((item) => item.label.toLowerCase().includes(normalized) || (item.category || '').toLowerCase().includes(normalized))
      : items;
    return matches.slice(0, maxResults);
  }, [items, debouncedQuery, maxResults]);

  useEffect(() => {
    setActiveIndex(filteredItems.length > 0 ? 0 : -1);
  }, [filteredItems.length, debouncedQuery]);

  function commitSelection(item) {
    setQuery(item.label);
    setIsOpen(false);
    setActiveIndex(-1);
    if (onSelect) onSelect(item);
  }

  function handleKeyDown(event) {
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (filteredItems.length ? (prev + 1) % filteredItems.length : -1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (filteredItems.length ? (prev - 1 + filteredItems.length) % filteredItems.length : -1));
    } else if (event.key === 'Enter' && isOpen && activeIndex >= 0 && filteredItems[activeIndex]) {
      event.preventDefault();
      commitSelection(filteredItems[activeIndex]);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
      <input
        type="text"
        role="combobox"
        aria-expanded={isOpen}
        aria-autocomplete="list"
        aria-controls="autocomplete-listbox"
        value={query}
        placeholder={placeholder}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        style={{ width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '14px' }}
      />
      {isOpen && (
        <ul
          id="autocomplete-listbox"
          role="listbox"
          style={{ position: 'absolute', top: '100%', left: 0, right: 0, margin: '4px 0 0', padding: 0, listStyle: 'none', backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', maxHeight: '260px', overflowY: 'auto', zIndex: 30 }}
        >
          {filteredItems.length === 0 ? (
            <li style={{ padding: '10px 12px', fontSize: '13px', color: '#6b7280' }}>No matching results</li>
          ) : (
            filteredItems.map((item, idx) => (
              <SuggestionOption
                key={item.id}
                item={item}
                query={debouncedQuery}
                isActive={idx === activeIndex}
                onSelect={commitSelection}
                onHover={() => setActiveIndex(idx)}
              />
            ))
          )}
        </ul>
      )}
    </div>
  );
}
