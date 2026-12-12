import React, { useEffect, useMemo, useState } from 'react';

export type NotificationCategory = 'all' | 'mentions' | 'security' | 'billing' | 'system';
export type ReadStatusFilter = 'all' | 'unread' | 'read';
export type NotificationPriority = 'low' | 'normal' | 'urgent';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: Exclude<NotificationCategory, 'all'>;
  priority: NotificationPriority;
  createdAt: string;
  read: boolean;
  actorName?: string;
  actionLabel?: string;
  actionHref?: string;
}

export interface NotificationCenterDrawerProps {
  isOpen: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkRead: (ids: string[]) => void;
  onMarkUnread: (ids: string[]) => void;
  onArchive: (ids: string[]) => void;
  onOpenNotification?: (item: NotificationItem) => void;
}

const CATEGORY_TABS: Array<{ id: NotificationCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'mentions', label: 'Mentions' },
  { id: 'security', label: 'Security' },
  { id: 'billing', label: 'Billing' },
  { id: 'system', label: 'System' },
];

const READ_FILTER_OPTIONS: Array<{ id: ReadStatusFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'read', label: 'Read' },
];

const PRIORITY_DOT_CLASS: Record<NotificationPriority, string> = {
  low: 'bg-slate-400',
  normal: 'bg-sky-500',
  urgent: 'bg-rose-500',
};

const CATEGORY_PILL_CLASS: Record<Exclude<NotificationCategory, 'all'>, string> = {
  mentions: 'bg-indigo-50 text-indigo-700',
  security: 'bg-rose-50 text-rose-700',
  billing: 'bg-amber-50 text-amber-700',
  system: 'bg-slate-100 text-slate-700',
};

function formatRelativeTime(isoTimestamp: string): string {
  const elapsedMs = Math.max(0, Date.now() - new Date(isoTimestamp).getTime());
  const minutes = Math.floor(elapsedMs / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function computeUnreadCounts(items: NotificationItem[]): Record<NotificationCategory, number> {
  const counts: Record<NotificationCategory, number> = { all: 0, mentions: 0, security: 0, billing: 0, system: 0 };
  for (const item of items) {
    if (!item.read) {
      counts.all += 1;
      counts[item.category] += 1;
    }
  }
  return counts;
}

function filterNotifications(
  items: NotificationItem[],
  category: NotificationCategory,
  readFilter: ReadStatusFilter,
  searchQuery: string
): NotificationItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (readFilter === 'unread' && item.read) return false;
    if (readFilter === 'read' && !item.read) return false;
    if (!normalizedQuery) return true;
    return `${item.title} ${item.message} ${item.actorName ?? ''}`.toLowerCase().includes(normalizedQuery);
  });
}

function useSelectionSet(visibleIds: string[]) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    const visibleSet = new Set(visibleIds);
    setSelectedIds((prev) => prev.filter((id) => visibleSet.has(id)));
  }, [visibleIds]);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
  const toggleAll = () => setSelectedIds(allSelected ? [] : visibleIds);
  const resetSelection = () => setSelectedIds([]);

  return { selectedIds, allSelected, toggleItem, toggleAll, resetSelection };
}

const DrawerHeader: React.FC<{
  totalUnread: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onClose: () => void;
}> = ({ totalUnread, searchQuery, onSearchChange, onClose }) => (
  <header className="border-b border-slate-200 px-5 py-4">
    <div className="mb-3 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 className="text-base font-semibold text-slate-900">Notifications</h2>
        <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs font-medium text-white">{totalUnread} unread</span>
      </div>
      <button type="button" onClick={onClose} className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800">
        Close
      </button>
    </div>
    <input
      type="search"
      value={searchQuery}
      onChange={(e) => onSearchChange(e.target.value)}
      placeholder="Search notifications or people..."
      aria-label="Search notifications"
      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:border-slate-500 focus:bg-white focus:outline-none"
    />
  </header>
);

const CategoryTabsBar: React.FC<{
  activeCategory: NotificationCategory;
  unreadCounts: Record<NotificationCategory, number>;
  onSelectCategory: (category: NotificationCategory) => void;
}> = ({ activeCategory, unreadCounts, onSelectCategory }) => (
  <nav aria-label="Notification categories" className="flex gap-1 overflow-x-auto border-b border-slate-200 px-4 py-2">
    {CATEGORY_TABS.map((tab) => {
      const isActive = tab.id === activeCategory;
      const count = unreadCounts[tab.id];
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onSelectCategory(tab.id)}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          <span>{tab.label}</span>
          {count > 0 && (
            <span className={`rounded-full px-1.5 text-[11px] ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>{count}</span>
          )}
        </button>
      );
    })}
  </nav>
);

const BulkToolbar: React.FC<{
  readFilter: ReadStatusFilter;
  onReadFilterChange: (filter: ReadStatusFilter) => void;
  allSelected: boolean;
  hasVisibleItems: boolean;
  selectedCount: number;
  onToggleAll: () => void;
  onBulkRead: () => void;
  onBulkUnread: () => void;
  onBulkArchive: () => void;
}> = ({ readFilter, onReadFilterChange, allSelected, hasVisibleItems, selectedCount, onToggleAll, onBulkRead, onBulkUnread, onBulkArchive }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-2.5">
    <div className="flex items-center gap-3">
      <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
        <input type="checkbox" disabled={!hasVisibleItems} checked={allSelected} onChange={onToggleAll} />
        <span>Select all</span>
      </label>
      <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5">
        {READ_FILTER_OPTIONS.map((opt) => (
          <button key={opt.id} type="button" onClick={() => onReadFilterChange(opt.id)} className={`rounded px-2 py-0.5 text-xs font-medium ${readFilter === opt.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'}`}>
            {opt.label}
          </button>
        ))}
      </div>
    </div>
    {selectedCount > 0 && (
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-slate-500">{selectedCount} selected</span>
        <button type="button" onClick={onBulkRead} className="rounded border border-slate-300 bg-white px-2 py-0.5 text-xs text-slate-700 hover:bg-slate-100">Mark read</button>
        <button type="button" onClick={onBulkUnread} className="rounded border border-slate-300 bg-white px-2 py-0.5 text-xs text-slate-700 hover:bg-slate-100">Mark unread</button>
        <button type="button" onClick={onBulkArchive} className="rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs text-rose-700 hover:bg-rose-100">Archive</button>
      </div>
    )}
  </div>
);

const NotificationRow: React.FC<{
  item: NotificationItem;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onToggleRead: (item: NotificationItem) => void;
  onArchive: (id: string) => void;
  onOpen?: (item: NotificationItem) => void;
}> = ({ item, selected, onToggleSelect, onToggleRead, onArchive, onOpen }) => (
  <li className={`border-b border-slate-100 px-5 py-3.5 transition-colors ${item.read ? 'bg-white' : 'bg-sky-50/40'}`}>
    <div className="flex items-start gap-3">
      <input type="checkbox" aria-label={`Select ${item.title}`} checked={selected} onChange={() => onToggleSelect(item.id)} className="mt-1" />
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${PRIORITY_DOT_CLASS[item.priority]}`} />
            <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium capitalize ${CATEGORY_PILL_CLASS[item.category]}`}>{item.category}</span>
            {item.actorName && <span className="text-xs font-medium text-slate-600">{item.actorName}</span>}
          </div>
          <time className="shrink-0 text-[11px] text-slate-400">{formatRelativeTime(item.createdAt)}</time>
        </div>
        <button type="button" onClick={() => onOpen?.(item)} className={`block text-left text-sm ${item.read ? 'font-medium text-slate-700' : 'font-semibold text-slate-900'}`}>
          {item.title}
        </button>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.message}</p>
        <div className="mt-2 flex items-center gap-3 text-xs">
          {item.actionLabel && item.actionHref && (
            <a href={item.actionHref} className="font-medium text-sky-700 hover:underline">{item.actionLabel}</a>
          )}
          <button type="button" onClick={() => onToggleRead(item)} className="text-slate-500 hover:text-slate-800">
            {item.read ? 'Mark unread' : 'Mark read'}
          </button>
          <button type="button" onClick={() => onArchive(item.id)} className="text-slate-500 hover:text-rose-700">Archive</button>
        </div>
      </div>
    </div>
  </li>
);

export const NotificationCenterDrawer: React.FC<NotificationCenterDrawerProps> = ({
  isOpen,
  notifications,
  onClose,
  onMarkRead,
  onMarkUnread,
  onArchive,
  onOpenNotification,
}) => {
  const [activeCategory, setActiveCategory] = useState<NotificationCategory>('all');
  const [readFilter, setReadFilter] = useState<ReadStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCounts = useMemo(() => computeUnreadCounts(notifications), [notifications]);
  const visibleItems = useMemo(
    () => filterNotifications(notifications, activeCategory, readFilter, searchQuery),
    [notifications, activeCategory, readFilter, searchQuery]
  );
  const visibleIds = useMemo(() => visibleItems.map((item) => item.id), [visibleItems]);
  const { selectedIds, allSelected, toggleItem, toggleAll, resetSelection } = useSelectionSet(visibleIds);

  if (!isOpen) return null;

  const handleBulkAction = (action: (ids: string[]) => void) => {
    if (selectedIds.length === 0) return;
    action(selectedIds);
    resetSelection();
  };

  const handleToggleSingleRead = (item: NotificationItem) => {
    if (item.read) onMarkUnread([item.id]);
    else onMarkRead([item.id]);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35" role="dialog" aria-modal="true" aria-label="Notification center">
      <aside className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <DrawerHeader totalUnread={unreadCounts.all} searchQuery={searchQuery} onSearchChange={setSearchQuery} onClose={onClose} />
        <CategoryTabsBar activeCategory={activeCategory} unreadCounts={unreadCounts} onSelectCategory={setActiveCategory} />
        <BulkToolbar
          readFilter={readFilter}
          onReadFilterChange={setReadFilter}
          allSelected={allSelected}
          hasVisibleItems={visibleItems.length > 0}
          selectedCount={selectedIds.length}
          onToggleAll={toggleAll}
          onBulkRead={() => handleBulkAction(onMarkRead)}
          onBulkUnread={() => handleBulkAction(onMarkUnread)}
          onBulkArchive={() => handleBulkAction(onArchive)}
        />
        <div className="flex-1 overflow-y-auto">
          {visibleItems.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center px-6 text-center">
              <p className="text-sm font-medium text-slate-700">No matching notifications</p>
              <p className="mt-1 text-xs text-slate-500">Try switching categories or clearing your search filter.</p>
            </div>
          ) : (
            <ul>
              {visibleItems.map((item) => (
                <NotificationRow
                  key={item.id}
                  item={item}
                  selected={selectedIds.includes(item.id)}
                  onToggleSelect={toggleItem}
                  onToggleRead={handleToggleSingleRead}
                  onArchive={(id) => onArchive([id])}
                  onOpen={onOpenNotification}
                />
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
};
