import React, { useMemo, useRef, useState } from 'react';

export interface TagOption {
  id: string;
  label: string;
  tone?: 'slate' | 'blue' | 'amber' | 'emerald';
}

export interface MultiSelectTagComboboxProps {
  availableTags: TagOption[];
  selectedTagIds: string[];
  onChange: (nextTagIds: string[]) => void;
  onCreateTag?: (label: string) => TagOption;
  placeholder?: string;
  maxSelections?: number;
}

const TONE_CLASS_MAP: Record<NonNullable<TagOption['tone']>, string> = {
  slate: 'tag-tone-slate',
  blue: 'tag-tone-blue',
  amber: 'tag-tone-amber',
  emerald: 'tag-tone-emerald',
};

function useTagCombobox(
  availableTags: TagOption[],
  selectedTagIds: string[],
  onChange: (nextIds: string[]) => void,
  onCreateTag?: (label: string) => TagOption,
  maxSelections?: number
) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const normalizedQuery = query.trim().toLowerCase();

  const selectedTags = useMemo(
    () => availableTags.filter((tag) => selectedTagIds.includes(tag.id)),
    [availableTags, selectedTagIds]
  );

  const filteredTags = useMemo(
    () =>
      normalizedQuery
        ? availableTags.filter((tag) => tag.label.toLowerCase().includes(normalizedQuery))
        : availableTags,
    [availableTags, normalizedQuery]
  );

  const canCreate = useMemo(
    () =>
      Boolean(onCreateTag && normalizedQuery) &&
      !availableTags.some((tag) => tag.label.toLowerCase() === normalizedQuery),
    [availableTags, normalizedQuery, onCreateTag]
  );

  const isLimitReached = maxSelections !== undefined && selectedTagIds.length >= maxSelections;

  const toggleTag = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      onChange(selectedTagIds.filter((id) => id !== tagId));
    } else if (!isLimitReached) {
      onChange([...selectedTagIds, tagId]);
    }
  };

  const createAndSelect = () => {
    if (!onCreateTag || !canCreate || isLimitReached) return;
    const created = onCreateTag(query.trim());
    onChange([...selectedTagIds, created.id]);
    setQuery('');
    setHighlightedIndex(0);
  };

  return {
    query, setQuery, isOpen, setIsOpen, highlightedIndex, setHighlightedIndex,
    selectedTags, filteredTags, canCreate, isLimitReached, toggleTag, createAndSelect,
  };
}

const TagChip: React.FC<{ tag: TagOption; onRemove: (id: string) => void }> = ({ tag, onRemove }) => (
  <span className={`tag-chip ${TONE_CLASS_MAP[tag.tone ?? 'slate']}`}>
    <span>{tag.label}</span>
    <button type="button" aria-label={`Remove ${tag.label}`} onClick={() => onRemove(tag.id)}>×</button>
  </span>
);

export const MultiSelectTagCombobox: React.FC<MultiSelectTagComboboxProps> = ({
  availableTags,
  selectedTagIds,
  onChange,
  onCreateTag,
  placeholder = 'Search or add tags...',
  maxSelections,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const state = useTagCombobox(availableTags, selectedTagIds, onChange, onCreateTag, maxSelections);
  const totalMenuCount = state.filteredTags.length + (state.canCreate ? 1 : 0);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      state.setIsOpen(true);
      state.setHighlightedIndex((prev) => (totalMenuCount > 0 ? (prev + 1) % totalMenuCount : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      state.setHighlightedIndex((prev) => (totalMenuCount > 0 ? (prev - 1 + totalMenuCount) % totalMenuCount : 0));
    } else if (event.key === 'Enter' && state.isOpen) {
      event.preventDefault();
      if (state.highlightedIndex < state.filteredTags.length) {
        state.toggleTag(state.filteredTags[state.highlightedIndex].id);
      } else if (state.canCreate) {
        state.createAndSelect();
      }
    } else if (event.key === 'Backspace' && !state.query && selectedTagIds.length > 0) {
      onChange(selectedTagIds.slice(0, -1));
    } else if (event.key === 'Escape') {
      state.setIsOpen(false);
    }
  };

  return (
    <div className="tag-combobox">
      <div className="tag-combobox-control" onClick={() => inputRef.current?.focus()}>
        {state.selectedTags.map((tag) => (
          <TagChip key={tag.id} tag={tag} onRemove={state.toggleTag} />
        ))}
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={state.isOpen}
          value={state.query}
          placeholder={state.isLimitReached ? 'Selection limit reached' : placeholder}
          onFocus={() => state.setIsOpen(true)}
          onChange={(e) => {
            state.setQuery(e.target.value);
            state.setHighlightedIndex(0);
            state.setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
        />
      </div>
      {state.isOpen && (
        <ul role="listbox" className="tag-combobox-menu">
          {state.filteredTags.map((tag, index) => {
            const isSelected = selectedTagIds.includes(tag.id);
            const isActive = index === state.highlightedIndex;
            return (
              <li
                key={tag.id}
                role="option"
                aria-selected={isSelected}
                className={isActive ? 'combobox-opt combobox-opt-active' : 'combobox-opt'}
                onMouseDown={(e) => {
                  e.preventDefault();
                  state.toggleTag(tag.id);
                }}
              >
                <span>{tag.label}</span>
                {isSelected && <span className="combobox-check">Selected</span>}
              </li>
            );
          })}
          {state.canCreate && (
            <li
              role="option"
              aria-selected={false}
              className={
                state.highlightedIndex === state.filteredTags.length
                  ? 'combobox-opt combobox-create combobox-opt-active'
                  : 'combobox-opt combobox-create'
              }
              onMouseDown={(e) => {
                e.preventDefault();
                state.createAndSelect();
              }}
            >
              Create &quot;{state.query.trim()}&quot;
            </li>
          )}
          {totalMenuCount === 0 && <li className="combobox-empty">No matching tags</li>}
        </ul>
      )}
    </div>
  );
};
