import React, { useState } from 'react';

export default function CategoryFolderBrowser({ items, defaultSelected, onPick, title, showCounts }) {
  const [openMap, setOpenMap] = useState({});
  const [activeId, setActiveId] = useState(defaultSelected || '');
  const [activeTrail, setActiveTrail] = useState('');
  const [filterText, setFilterText] = useState('');

  const handleExpandEverything = () => {
    const map = {};
    const stack = [...(items || [])];
    while (stack.length > 0) {
      const curr = stack.pop();
      if (curr && curr.children && curr.children.length > 0) {
        map[curr.id] = true;
        for (let i = 0; i < curr.children.length; i += 1) {
          stack.push(curr.children[i]);
        }
      }
    }
    setOpenMap(map);
  };

  const q = filterText.trim().toLowerCase();

  return (
    <div style={{ border: '1px solid #d1d5db', borderRadius: 10, padding: 14, maxWidth: 440, backgroundColor: '#fff' }}>
      {title ? <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 15 }}>{title}</div> : null}
      <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
        <input
          type="text"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Search folders..."
          style={{ flex: 1, padding: '6px 8px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13 }}
        />
        <button type="button" onClick={handleExpandEverything} style={{ padding: '5px 9px', fontSize: 12 }}>
          Expand All
        </button>
        <button type="button" onClick={() => setOpenMap({})} style={{ padding: '5px 9px', fontSize: 12 }}>
          Collapse All
        </button>
      </div>

      {!items || items.length === 0 ? (
        <p style={{ color: '#6b7280', fontSize: 13 }}>No folders available.</p>
      ) : (
        <div>
          {items.map((root) => {
            const rootMatch = !q || root.label.toLowerCase().includes(q) || (root.children || []).some((c) => c.label.toLowerCase().includes(q) || (c.children || []).some((g) => g.label.toLowerCase().includes(q)));
            if (!rootMatch) return null;
            const rootOpen = Boolean(openMap[root.id]);
            return (
              <div key={root.id}>
                <div
                  onClick={() => {
                    setActiveId(root.id);
                    setActiveTrail(root.label);
                    if (onPick) onPick(root);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '6px 8px',
                    borderRadius: 6,
                    cursor: 'pointer',
                    backgroundColor: activeId === root.id ? '#dbeafe' : 'transparent',
                    fontWeight: activeId === root.id ? 600 : 400,
                  }}
                >
                  {root.children && root.children.length > 0 ? (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMap({ ...openMap, [root.id]: !rootOpen });
                      }}
                      style={{ width: 20, cursor: 'pointer', userSelect: 'none' }}
                    >
                      {rootOpen ? '▾' : '▸'}
                    </span>
                  ) : (
                    <span style={{ width: 20 }}>•</span>
                  )}
                  <span style={{ flex: 1, fontSize: 14 }}>{root.label}</span>
                  {showCounts !== false && typeof root.count === 'number' ? (
                    <span style={{ fontSize: 11, color: '#6b7280', backgroundColor: '#f3f4f6', padding: '1px 6px', borderRadius: 10 }}>{root.count}</span>
                  ) : null}
                </div>

                {rootOpen && root.children && root.children.length > 0 ? (
                  <div>
                    {root.children.map((child) => {
                      const childMatch = !q || child.label.toLowerCase().includes(q) || root.label.toLowerCase().includes(q) || (child.children || []).some((g) => g.label.toLowerCase().includes(q));
                      if (!childMatch) return null;
                      const childOpen = Boolean(openMap[child.id]);
                      return (
                        <div key={child.id}>
                          <div
                            onClick={() => {
                              setActiveId(child.id);
                              setActiveTrail(`${root.label} / ${child.label}`);
                              if (onPick) onPick(child);
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              padding: '5px 8px 5px 26px',
                              borderRadius: 6,
                              cursor: 'pointer',
                              backgroundColor: activeId === child.id ? '#dbeafe' : 'transparent',
                              fontWeight: activeId === child.id ? 600 : 400,
                            }}
                          >
                            {child.children && child.children.length > 0 ? (
                              <span
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenMap({ ...openMap, [child.id]: !childOpen });
                                }}
                                style={{ width: 20, cursor: 'pointer', userSelect: 'none' }}
                              >
                                {childOpen ? '▾' : '▸'}
                              </span>
                            ) : (
                              <span style={{ width: 20 }}>•</span>
                            )}
                            <span style={{ flex: 1, fontSize: 13 }}>{child.label}</span>
                            {showCounts !== false && typeof child.count === 'number' ? (
                              <span style={{ fontSize: 11, color: '#6b7280', backgroundColor: '#f3f4f6', padding: '1px 6px', borderRadius: 10 }}>{child.count}</span>
                            ) : null}
                          </div>

                          {childOpen && child.children && child.children.length > 0 ? (
                            <div>
                              {child.children.map((leaf) => (
                                <div
                                  key={leaf.id}
                                  onClick={() => {
                                    setActiveId(leaf.id);
                                    setActiveTrail(`${root.label} / ${child.label} / ${leaf.label}`);
                                    if (onPick) onPick(leaf);
                                  }}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '5px 8px 5px 46px',
                                    borderRadius: 6,
                                    cursor: 'pointer',
                                    backgroundColor: activeId === leaf.id ? '#dbeafe' : 'transparent',
                                    fontWeight: activeId === leaf.id ? 600 : 400,
                                  }}
                                >
                                  <span style={{ width: 20 }}>•</span>
                                  <span style={{ flex: 1, fontSize: 13 }}>{leaf.label}</span>
                                  {showCounts !== false && typeof leaf.count === 'number' ? (
                                    <span style={{ fontSize: 11, color: '#6b7280' }}>{leaf.count}</span>
                                  ) : null}
                                </div>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {activeTrail ? (
        <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid #e5e7eb', fontSize: 12, color: '#4b5563' }}>
          Selected: {activeTrail}
        </div>
      ) : null}
    </div>
  );
}
