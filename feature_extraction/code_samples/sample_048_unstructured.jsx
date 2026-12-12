import React, { useState } from 'react';

export function MediaGalleryGrid(props) {
  const [tag, setTag] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState([]);
  const [lightboxId, setLightboxId] = useState(null);
  const [sortMode, setSortMode] = useState('default');

  const rawItems = props.items ? props.items : [];
  const tags = ['all'];
  for (let i = 0; i < rawItems.length; i++) {
    const tList = rawItems[i].tags ? rawItems[i].tags : [];
    for (let j = 0; j < tList.length; j++) {
      if (tags.indexOf(tList[j]) === -1) {
        tags.push(tList[j]);
      }
    }
  }

  const filtered = [];
  for (let i = 0; i < rawItems.length; i++) {
    const it = rawItems[i];
    const okTag = tag === 'all' || (it.tags && it.tags.indexOf(tag) !== -1);
    const q = query.trim().toLowerCase();
    const okQuery =
      !q ||
      it.title.toLowerCase().indexOf(q) !== -1 ||
      (it.mimeType && it.mimeType.toLowerCase().indexOf(q) !== -1);
    if (okTag && okQuery) {
      filtered.push(it);
    }
  }

  if (sortMode === 'name') {
    filtered.sort((a, b) => (a.title > b.title ? 1 : -1));
  } else if (sortMode === 'size') {
    filtered.sort((a, b) => (b.sizeBytes || 0) - (a.sizeBytes || 0));
  }

  let activePreview = null;
  let activeIndex = -1;
  for (let i = 0; i < filtered.length; i++) {
    if (filtered[i].id === lightboxId) {
      activePreview = filtered[i];
      activeIndex = i;
    }
  }

  return (
    <div style={{ padding: 16, border: '1px solid #e1e4e8', borderRadius: 8 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter media by title or type..."
            style={{ padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: 6 }}
          />
          <select value={sortMode} onChange={(e) => setSortMode(e.target.value)}>
            <option value="default">Default Order</option>
            <option value="name">Name</option>
            <option value="size">Size</option>
          </select>
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(t)}
              style={{
                padding: '4px 10px',
                borderRadius: 12,
                border: '1px solid #cbd5e1',
                background: tag === t ? '#1d4ed8' : '#f8fafc',
                color: tag === t ? '#ffffff' : '#334155',
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {selected.length > 0 ? (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span>{selected.length} selected</span>
            <button type="button" onClick={() => setSelected([])}>Clear</button>
            {props.onDeleteItems ? (
              <button
                type="button"
                onClick={() => { props.onDeleteItems(selected); setSelected([]); }}
                style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '6px 10px' }}
              >
                Remove Selected
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div style={{ padding: 32, textAlign: 'center', color: '#64748b' }}>
          No media files match the current filter.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
          {filtered.map((item) => {
            const isSel = selected.indexOf(item.id) !== -1;
            const kb = !item.sizeBytes || item.sizeBytes <= 0 ? 0 : Math.round(item.sizeBytes / 1024);
            return (
              <div
                key={item.id}
                style={{
                  border: isSel ? '2px solid #1d4ed8' : '1px solid #cbd5e1',
                  borderRadius: 6,
                  padding: 8,
                  background: isSel ? '#eff6ff' : '#ffffff',
                }}
              >
                <div style={{ position: 'relative', marginBottom: 6 }}>
                  <img
                    src={item.thumbnailUrl ? item.thumbnailUrl : item.url}
                    alt={item.title}
                    style={{ width: '100%', height: 120, objectFit: 'cover', cursor: 'pointer' }}
                    onClick={() => setLightboxId(item.id)}
                  />
                  <input
                    type="checkbox"
                    checked={isSel}
                    onChange={() => {
                      if (isSel) {
                        setSelected(selected.filter((x) => x !== item.id));
                      } else {
                        setSelected(selected.concat([item.id]));
                      }
                    }}
                    style={{ position: 'absolute', top: 6, left: 6 }}
                  />
                </div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{item.title}</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>
                  {kb >= 1024 ? (item.sizeBytes / (1024 * 1024)).toFixed(1) + ' MB' : kb + ' KB'}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activePreview ? (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', padding: 20, borderRadius: 10, maxWidth: 640, width: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <strong>{activePreview.title} ({activePreview.mimeType || 'image/*'})</strong>
              <button type="button" onClick={() => setLightboxId(null)}>Close</button>
            </div>
            <img src={activePreview.url} alt={activePreview.title} style={{ width: '100%', maxHeight: 360, objectFit: 'contain' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
              <button type="button" disabled={activeIndex <= 0} onClick={() => activeIndex > 0 && setLightboxId(filtered[activeIndex - 1].id)}>Previous</button>
              <button type="button" disabled={activeIndex >= filtered.length - 1} onClick={() => activeIndex < filtered.length - 1 && setLightboxId(filtered[activeIndex + 1].id)}>Next</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
