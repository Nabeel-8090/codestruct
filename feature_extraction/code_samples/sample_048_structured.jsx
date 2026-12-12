import React, { useMemo, useState } from 'react';

function collectAvailableTags(items) {
  const tagSet = new Set();
  for (const item of items) {
    for (const tag of item.tags || []) tagSet.add(tag);
  }
  return ['all', ...Array.from(tagSet).sort()];
}

function filterMediaItems(items, activeTag, searchTerm) {
  const normalizedQuery = searchTerm.trim().toLowerCase();
  return items.filter((item) => {
    const matchesTag = activeTag === 'all' || (item.tags || []).includes(activeTag);
    const matchesQuery =
      !normalizedQuery ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      (item.mimeType || '').toLowerCase().includes(normalizedQuery);
    return matchesTag && matchesQuery;
  });
}

function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function GalleryToolbar({
  tags, activeTag, searchTerm, selectedCount,
  onTagChange, onSearchChange, onClearSelection, onDeleteSelected,
}) {
  return (
    <header className="gallery-toolbar">
      <div className="gallery-toolbar__filters">
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filter media by title or type..."
          aria-label="Filter media"
        />
        <div className="tag-pills" role="group" aria-label="Tag filters">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className={activeTag === tag ? 'tag-pill tag-pill--active' : 'tag-pill'}
              onClick={() => onTagChange(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {selectedCount > 0 && (
        <div className="gallery-toolbar__selection">
          <span>{selectedCount} selected</span>
          <button type="button" onClick={onClearSelection}>Clear</button>
          {onDeleteSelected && (
            <button type="button" className="danger-btn" onClick={onDeleteSelected}>Remove Selected</button>
          )}
        </div>
      )}
    </header>
  );
}

function MediaCard({ item, isSelected, onToggleSelect, onOpenPreview }) {
  return (
    <article className={isSelected ? 'media-card media-card--selected' : 'media-card'}>
      <div className="media-card__thumb">
        <img src={item.thumbnailUrl || item.url} alt={item.title} onClick={() => onOpenPreview(item)} />
        <input
          type="checkbox"
          className="media-card__check"
          checked={isSelected}
          onChange={() => onToggleSelect(item.id)}
          aria-label={`Select ${item.title}`}
        />
      </div>
      <div className="media-card__meta">
        <h4 className="media-card__title">{item.title}</h4>
        <span className="media-card__size">{formatFileSize(item.sizeBytes)}</span>
      </div>
    </article>
  );
}

function PreviewLightbox({ item, hasPrevious, hasNext, onPrevious, onNext, onClose }) {
  if (!item) return null;
  return (
    <div className="lightbox-backdrop" role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="lightbox-card">
        <header className="lightbox-card__header">
          <h3>{item.title} ({formatFileSize(item.sizeBytes)})</h3>
          <button type="button" onClick={onClose} aria-label="Close preview">Close</button>
        </header>
        <div className="lightbox-card__stage">
          <img src={item.url} alt={item.title} />
        </div>
        <footer className="lightbox-card__footer">
          <button type="button" onClick={onPrevious} disabled={!hasPrevious}>Previous</button>
          <button type="button" onClick={onNext} disabled={!hasNext}>Next</button>
        </footer>
      </div>
    </div>
  );
}

export function MediaGalleryGrid({ items = [], onDeleteItems }) {
  const [activeTag, setActiveTag] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [previewId, setPreviewId] = useState(null);

  const availableTags = useMemo(() => collectAvailableTags(items), [items]);
  const visibleItems = useMemo(
    () => filterMediaItems(items, activeTag, searchTerm),
    [items, activeTag, searchTerm]
  );

  const previewIndex = visibleItems.findIndex((item) => item.id === previewId);
  const previewItem = previewIndex >= 0 ? visibleItems[previewIndex] : null;

  function toggleSelection(itemId) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  }

  function handleDeleteSelected() {
    if (!onDeleteItems || selectedIds.size === 0) return;
    onDeleteItems(Array.from(selectedIds));
    setSelectedIds(new Set());
  }

  return (
    <section className="media-gallery">
      <GalleryToolbar
        tags={availableTags}
        activeTag={activeTag}
        searchTerm={searchTerm}
        selectedCount={selectedIds.size}
        onTagChange={setActiveTag}
        onSearchChange={setSearchTerm}
        onClearSelection={() => setSelectedIds(new Set())}
        onDeleteSelected={onDeleteItems ? handleDeleteSelected : null}
      />

      {visibleItems.length === 0 ? (
        <p className="media-gallery__empty">No media files match the current filter.</p>
      ) : (
        <div className="media-grid">
          {visibleItems.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              isSelected={selectedIds.has(item.id)}
              onToggleSelect={toggleSelection}
              onOpenPreview={(chosen) => setPreviewId(chosen.id)}
            />
          ))}
        </div>
      )}

      <PreviewLightbox
        item={previewItem}
        hasPrevious={previewIndex > 0}
        hasNext={previewIndex >= 0 && previewIndex < visibleItems.length - 1}
        onPrevious={() => previewIndex > 0 && setPreviewId(visibleItems[previewIndex - 1].id)}
        onNext={() => previewIndex >= 0 && previewIndex < visibleItems.length - 1 && setPreviewId(visibleItems[previewIndex + 1].id)}
        onClose={() => setPreviewId(null)}
      />
    </section>
  );
}
