import React, { useMemo, useState } from 'react';

function collectBranchIds(nodes) {
  const ids = [];
  for (const node of nodes) {
    if (node.children?.length) {
      ids.push(node.id, ...collectBranchIds(node.children));
    }
  }
  return ids;
}

function filterTreeNodes(nodes, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return nodes;

  return nodes.reduce((acc, node) => {
    const childMatches = node.children ? filterTreeNodes(node.children, normalized) : [];
    const selfMatches = node.label.toLowerCase().includes(normalized);
    if (selfMatches || childMatches.length > 0) {
      acc.push({
        ...node,
        children: childMatches.length > 0 ? childMatches : node.children,
      });
    }
    return acc;
  }, []);
}

function findNodePath(nodes, targetId, trail = []) {
  for (const node of nodes) {
    const nextTrail = [...trail, node.label];
    if (node.id === targetId) return nextTrail;
    if (node.children?.length) {
      const found = findNodePath(node.children, targetId, nextTrail);
      if (found) return found;
    }
  }
  return null;
}

function useCategoryTree(nodes, initialSelectedId) {
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [selectedId, setSelectedId] = useState(initialSelectedId ?? null);
  const [searchQuery, setSearchQuery] = useState('');

  const allBranchIds = useMemo(() => collectBranchIds(nodes), [nodes]);
  const visibleNodes = useMemo(() => filterTreeNodes(nodes, searchQuery), [nodes, searchQuery]);
  const selectedPath = useMemo(() => findNodePath(nodes, selectedId), [nodes, selectedId]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setExpandedIds(new Set(allBranchIds));
  const collapseAll = () => setExpandedIds(new Set());

  return {
    expandedIds, selectedId, setSelectedId, searchQuery, setSearchQuery,
    visibleNodes, selectedPath, toggleExpand, expandAll, collapseAll,
  };
}

function TreeNodeRow({ node, depth, expandedIds, selectedId, onToggleExpand, onSelect }) {
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const isExpanded = expandedIds.has(node.id);
  const isSelected = selectedId === node.id;

  return (
    <li style={{ listStyle: 'none' }}>
      <div
        onClick={() => onSelect(node)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 10px',
          paddingLeft: 10 + depth * 18,
          borderRadius: 6,
          cursor: 'pointer',
          backgroundColor: isSelected ? '#eff6ff' : 'transparent',
          color: isSelected ? '#1d4ed8' : '#111827',
          fontWeight: isSelected ? 600 : 400,
        }}
      >
        {hasChildren ? (
          <button
            type="button"
            aria-label={isExpanded ? `Collapse ${node.label}` : `Expand ${node.label}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(node.id);
            }}
            style={{ width: 20, height: 20, border: 'none', background: 'transparent', cursor: 'pointer' }}
          >
            {isExpanded ? '▾' : '▸'}
          </button>
        ) : (
          <span style={{ width: 20, display: 'inline-block', textAlign: 'center', color: '#9ca3af' }}>•</span>
        )}
        <span style={{ flex: 1, fontSize: 14 }}>{node.label}</span>
        {typeof node.count === 'number' && (
          <span style={{ fontSize: 12, color: '#6b7280', backgroundColor: '#f3f4f6', padding: '1px 7px', borderRadius: 999 }}>
            {node.count}
          </span>
        )}
      </div>

      {hasChildren && isExpanded && (
        <ul style={{ margin: 0, padding: 0 }}>
          {node.children.map((child) => (
            <TreeNodeRow
              key={child.id}
              node={child}
              depth={depth + 1}
              expandedIds={expandedIds}
              selectedId={selectedId}
              onToggleExpand={onToggleExpand}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function CategoryTreeView({ nodes = [], initialSelectedId = null, onSelectCategory }) {
  const tree = useCategoryTree(nodes, initialSelectedId);

  const handleSelect = (node) => {
    tree.setSelectedId(node.id);
    onSelectCategory?.(node);
  };

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 14, maxWidth: 420 }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <input
          type="text"
          value={tree.searchQuery}
          onChange={(e) => tree.setSearchQuery(e.target.value)}
          placeholder="Filter categories..."
          style={{ flex: 1, padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13 }}
        />
        <button type="button" onClick={tree.expandAll} style={{ padding: '6px 10px', fontSize: 12 }}>
          Expand All
        </button>
        <button type="button" onClick={tree.collapseAll} style={{ padding: '6px 10px', fontSize: 12 }}>
          Collapse All
        </button>
      </div>

      {tree.visibleNodes.length === 0 ? (
        <div style={{ padding: 16, textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
          No matching categories found.
        </div>
      ) : (
        <ul style={{ margin: 0, padding: 0 }}>
          {tree.visibleNodes.map((node) => (
            <TreeNodeRow
              key={node.id}
              node={node}
              depth={0}
              expandedIds={tree.expandedIds}
              selectedId={tree.selectedId}
              onToggleExpand={tree.toggleExpand}
              onSelect={handleSelect}
            />
          ))}
        </ul>
      )}

      {tree.selectedPath && (
        <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid #f3f4f6', fontSize: 12, color: '#4b5563' }}>
          Selected: {tree.selectedPath.join(' / ')}
        </div>
      )}
    </div>
  );
}
