import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

function scoreFuzzyMatch(query, text) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return { matched: true, score: 0, indices: [] };
  }

  const lowerText = text.toLowerCase();
  const indices = [];
  let queryPos = 0;
  let score = 0;
  let consecutiveStreak = 0;

  for (let i = 0; i < lowerText.length && queryPos < normalizedQuery.length; i++) {
    if (lowerText[i] === normalizedQuery[queryPos]) {
      indices.push(i);
      const isBoundary = i === 0 || /[\s\-_/>]/.test(lowerText[i - 1]);
      consecutiveStreak += 1;
      score += 10 + consecutiveStreak * 4 + (isBoundary ? 8 : 0);
      queryPos += 1;
    } else {
      consecutiveStreak = 0;
    }
  }

  if (queryPos < normalizedQuery.length) {
    return { matched: false, score: -1, indices: [] };
  }

  score -= (lowerText.length - normalizedQuery.length) * 0.2;
  return { matched: true, score, indices };
}

function buildActionGroups(actions, query, recentIds) {
  const recentSet = new Set(recentIds);
  const scored = [];

  for (const action of actions) {
    const titleMatch = scoreFuzzyMatch(query, action.label);
    const keywordText = (action.keywords || []).join(' ');
    const keywordMatch = keywordText ? scoreFuzzyMatch(query, keywordText) : { matched: false, score: -1 };
    const bestMatched = titleMatch.matched || keywordMatch.matched;

    if (bestMatched) {
      const baseScore = Math.max(titleMatch.score, keywordMatch.score * 0.75);
      const recencyBonus = recentSet.has(action.id) ? 12 : 0;
      scored.push({
        action,
        score: baseScore + recencyBonus,
        indices: titleMatch.matched ? titleMatch.indices : [],
        isRecent: !query.trim() && recentSet.has(action.id),
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const groupMap = new Map();
  if (!query.trim()) {
    const recentItems = scored.filter((entry) => entry.isRecent);
    if (recentItems.length > 0) {
      groupMap.set('Recent', recentItems);
    }
  }

  for (const entry of scored) {
    if (entry.isRecent && !query.trim()) continue;
    const category = entry.action.group || 'General';
    if (!groupMap.has(category)) {
      groupMap.set(category, []);
    }
    groupMap.get(category).push(entry);
  }

  const sections = [];
  const flatEntries = [];
  for (const [groupName, entries] of groupMap.entries()) {
    const indexedEntries = entries.map((entry) => {
      const flatIndex = flatEntries.length;
      const fullEntry = { ...entry, flatIndex };
      flatEntries.push(fullEntry);
      return fullEntry;
    });
    sections.push({ groupName, entries: indexedEntries });
  }

  return { sections, flatEntries };
}

function usePaletteController({ actions, initialRecentIds, controlledOpen, onOpenChange, onRunAction }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentIds, setRecentIds] = useState(initialRecentIds);

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpenState = useCallback(
    (nextOpen) => {
      if (controlledOpen === undefined) {
        setInternalOpen(nextOpen);
      }
      if (onOpenChange) {
        onOpenChange(nextOpen);
      }
      if (!nextOpen) {
        setQuery('');
        setActiveIndex(0);
      }
    },
    [controlledOpen, onOpenChange]
  );

  const { sections, flatEntries } = useMemo(
    () => buildActionGroups(actions, query, recentIds),
    [actions, query, recentIds]
  );

  const runEntry = useCallback(
    (entry) => {
      if (!entry || entry.action.disabled) return;
      setRecentIds((prev) => [entry.action.id, ...prev.filter((id) => id !== entry.action.id)].slice(0, 5));
      if (entry.action.onSelect) {
        entry.action.onSelect(entry.action);
      }
      if (onRunAction) {
        onRunAction(entry.action);
      }
      setOpenState(false);
    },
    [onRunAction, setOpenState]
  );

  useEffect(() => {
    function onGlobalKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpenState(!isOpen);
      } else if (isOpen && event.key === 'Escape') {
        event.preventDefault();
        setOpenState(false);
      }
    }
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [isOpen, setOpenState]);

  useEffect(() => {
    if (activeIndex >= flatEntries.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, flatEntries.length]);

  const handleInputKeyDown = useCallback(
    (event) => {
      if (flatEntries.length === 0) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => (prev + 1) % flatEntries.length);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) => (prev - 1 + flatEntries.length) % flatEntries.length);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        runEntry(flatEntries[activeIndex]);
      }
    },
    [activeIndex, flatEntries, runEntry]
  );

  return {
    isOpen,
    setOpenState,
    query,
    setQuery: (nextQuery) => {
      setQuery(nextQuery);
      setActiveIndex(0);
    },
    activeIndex,
    setActiveIndex,
    sections,
    flatEntries,
    runEntry,
    handleInputKeyDown,
  };
}

function HighlightedText({ text, indices }) {
  if (!indices || indices.length === 0) {
    return <span>{text}</span>;
  }
  const indexSet = new Set(indices);
  return (
    <span>
      {text.split('').map((char, idx) =>
        indexSet.has(idx) ? (
          <mark key={idx} className="palette-highlight">
            {char}
          </mark>
        ) : (
          <React.Fragment key={idx}>{char}</React.Fragment>
        )
      )}
    </span>
  );
}

function CommandRow({ entry, isActive, onHover, onSelect }) {
  const { action, indices, flatIndex } = entry;
  return (
    <li
      role="option"
      aria-selected={isActive}
      aria-disabled={Boolean(action.disabled)}
      className={isActive ? 'palette-row palette-row--active' : 'palette-row'}
      onMouseEnter={() => onHover(flatIndex)}
      onClick={() => onSelect(entry)}
    >
      <div className="palette-row__main">
        <HighlightedText text={action.label} indices={indices} />
        {action.subtitle && <span className="palette-row__subtitle">{action.subtitle}</span>}
      </div>
      {action.shortcut && <kbd className="palette-row__kbd">{action.shortcut}</kbd>}
    </li>
  );
}

function CommandSection({ section, activeIndex, onHover, onSelect }) {
  return (
    <div className="palette-section" role="group" aria-label={section.groupName}>
      <div className="palette-section__heading">{section.groupName}</div>
      <ul className="palette-section__list">
        {section.entries.map((entry) => (
          <CommandRow
            key={`${section.groupName}-${entry.action.id}`}
            entry={entry}
            isActive={entry.flatIndex === activeIndex}
            onHover={onHover}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </div>
  );
}

export function CommandPalette({
  actions = [],
  initialRecentIds = [],
  open,
  onOpenChange,
  onRunAction,
  placeholder = 'Type a command or search...',
}) {
  const inputRef = useRef(null);
  const controller = usePaletteController({
    actions,
    initialRecentIds,
    controlledOpen: open,
    onOpenChange,
    onRunAction,
  });

  useEffect(() => {
    if (controller.isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [controller.isOpen]);

  if (!controller.isOpen) {
    return (
      <button type="button" className="palette-trigger" onClick={() => controller.setOpenState(true)}>
        <span>Search commands...</span>
        <kbd>Cmd+K</kbd>
      </button>
    );
  }

  return (
    <div className="palette-overlay" role="dialog" aria-modal="true" aria-label="Command Palette">
      <div className="palette-modal">
        <div className="palette-search">
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-list"
            value={controller.query}
            onChange={(e) => controller.setQuery(e.target.value)}
            onKeyDown={controller.handleInputKeyDown}
            placeholder={placeholder}
          />
          <button type="button" onClick={() => controller.setOpenState(false)}>
            Esc
          </button>
        </div>

        <div id="command-palette-list" role="listbox" className="palette-results">
          {controller.sections.length === 0 ? (
            <div className="palette-empty">No commands matched "{controller.query}".</div>
          ) : (
            controller.sections.map((section) => (
              <CommandSection
                key={section.groupName}
                section={section}
                activeIndex={controller.activeIndex}
                onHover={controller.setActiveIndex}
                onSelect={controller.runEntry}
              />
            ))
          )}
        </div>

        <footer className="palette-footer">
          <span>Up/Down to navigate</span>
          <span>Enter to run</span>
          <span>Esc to close</span>
        </footer>
      </div>
    </div>
  );
}
