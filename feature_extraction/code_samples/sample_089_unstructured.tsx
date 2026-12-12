import React, { useEffect, useState } from 'react';

export const NotificationCenterDrawer = (props: any) => {
  const [cat, setCat] = useState<string>('all');
  const [status, setStatus] = useState<string>('all');
  const [q, setQ] = useState<string>('');
  const [picked, setPicked] = useState<any[]>([]);

  const items: any[] = Array.isArray(props.notifications) ? props.notifications : [];

  const filtered = items.filter((it: any) => {
    if (cat !== 'all' && it.category !== cat) return false;
    if (status === 'unread' && it.read) return false;
    if (status === 'read' && !it.read) return false;
    if (q.trim() !== '') {
      const s = q.trim().toLowerCase();
      const t = ((it.title || '') + ' ' + (it.message || '') + ' ' + (it.actorName || '')).toLowerCase();
      if (t.indexOf(s) === -1) return false;
    }
    return true;
  });

  useEffect(() => {
    setPicked((prev) => prev.filter((id) => filtered.some((x: any) => x.id === id)));
  }, [cat, status, q, items.length]);

  if (!props.isOpen) return null;

  const allUnread = items.filter((x: any) => !x.read).length;
  const mentionsUnread = items.filter((x: any) => !x.read && x.category === 'mentions').length;
  const secUnread = items.filter((x: any) => !x.read && x.category === 'security').length;
  const billUnread = items.filter((x: any) => !x.read && x.category === 'billing').length;
  const sysUnread = items.filter((x: any) => !x.read && x.category === 'system').length;
  const allChecked = filtered.length > 0 && filtered.every((x: any) => picked.indexOf(x.id) !== -1);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35">
      <aside className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="border-b border-slate-200 px-5 py-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-slate-900">Notifications</h2>
              <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs font-medium text-white">
                {allUnread} unread
              </span>
            </div>
            <button
              type="button"
              onClick={props.onClose}
              className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100"
            >
              Close
            </button>
          </div>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search notifications or people..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-800"
          />
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-4 py-2">
          <button
            type="button"
            onClick={() => setCat('all')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${cat === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <span>All</span>
            {allUnread > 0 ? <span className={`rounded-full px-1.5 text-[11px] ${cat === 'all' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>{allUnread}</span> : null}
          </button>
          <button
            type="button"
            onClick={() => setCat('mentions')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${cat === 'mentions' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <span>Mentions</span>
            {mentionsUnread > 0 ? <span className={`rounded-full px-1.5 text-[11px] ${cat === 'mentions' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>{mentionsUnread}</span> : null}
          </button>
          <button
            type="button"
            onClick={() => setCat('security')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${cat === 'security' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <span>Security</span>
            {secUnread > 0 ? <span className={`rounded-full px-1.5 text-[11px] ${cat === 'security' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>{secUnread}</span> : null}
          </button>
          <button
            type="button"
            onClick={() => setCat('billing')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${cat === 'billing' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <span>Billing</span>
            {billUnread > 0 ? <span className={`rounded-full px-1.5 text-[11px] ${cat === 'billing' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>{billUnread}</span> : null}
          </button>
          <button
            type="button"
            onClick={() => setCat('system')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${cat === 'system' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <span>System</span>
            {sysUnread > 0 ? <span className={`rounded-full px-1.5 text-[11px] ${cat === 'system' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>{sysUnread}</span> : null}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-2.5">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                disabled={filtered.length === 0}
                checked={allChecked}
                onChange={() => {
                  if (allChecked) {
                    setPicked([]);
                  } else {
                    setPicked(filtered.map((x: any) => x.id));
                  }
                }}
              />
              <span>Select all</span>
            </label>
            <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5">
              <button type="button" onClick={() => setStatus('all')} className={`rounded px-2 py-0.5 text-xs font-medium ${status === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>All</button>
              <button type="button" onClick={() => setStatus('unread')} className={`rounded px-2 py-0.5 text-xs font-medium ${status === 'unread' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Unread</button>
              <button type="button" onClick={() => setStatus('read')} className={`rounded px-2 py-0.5 text-xs font-medium ${status === 'read' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Read</button>
            </div>
          </div>

          {picked.length > 0 ? (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-500">{picked.length} selected</span>
              <button
                type="button"
                onClick={() => {
                  if (props.onMarkRead) props.onMarkRead(picked);
                  setPicked([]);
                }}
                className="rounded border border-slate-300 bg-white px-2 py-0.5 text-xs text-slate-700"
              >
                Mark read
              </button>
              <button
                type="button"
                onClick={() => {
                  if (props.onMarkUnread) props.onMarkUnread(picked);
                  setPicked([]);
                }}
                className="rounded border border-slate-300 bg-white px-2 py-0.5 text-xs text-slate-700"
              >
                Mark unread
              </button>
              <button
                type="button"
                onClick={() => {
                  if (props.onArchive) props.onArchive(picked);
                  setPicked([]);
                }}
                className="rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs text-rose-700"
              >
                Archive
              </button>
            </div>
          ) : null}
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center px-6 text-center">
              <p className="text-sm font-medium text-slate-700">No matching notifications</p>
              <p className="mt-1 text-xs text-slate-500">Try switching categories or clearing your search filter.</p>
            </div>
          ) : (
            <ul>
              {filtered.map((item: any) => {
                const diff = Math.max(0, Date.now() - new Date(item.createdAt).getTime());
                const mins = Math.floor(diff / 60000);
                const hrs = Math.floor(diff / 3600000);
                const days = Math.floor(diff / 86400000);
                const timeStr = mins < 1 ? 'Just now' : mins < 60 ? `${mins}m ago` : hrs < 24 ? `${hrs}h ago` : `${days}d ago`;
                const isPicked = picked.indexOf(item.id) !== -1;

                return (
                  <li key={item.id} className={`border-b border-slate-100 px-5 py-3.5 ${item.read ? 'bg-white' : 'bg-sky-50/40'}`}>
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isPicked}
                        onChange={() => {
                          if (isPicked) {
                            setPicked(picked.filter((id) => id !== item.id));
                          } else {
                            setPicked([...picked, item.id]);
                          }
                        }}
                        className="mt-1"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                item.priority === 'urgent'
                                  ? 'bg-rose-500'
                                  : item.priority === 'normal'
                                    ? 'bg-sky-500'
                                    : 'bg-slate-400'
                              }`}
                            />
                            <span
                              className={`rounded px-1.5 py-0.5 text-[11px] font-medium capitalize ${
                                item.category === 'mentions'
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : item.category === 'security'
                                    ? 'bg-rose-50 text-rose-700'
                                    : item.category === 'billing'
                                      ? 'bg-amber-50 text-amber-700'
                                      : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {item.category}
                            </span>
                            {item.actorName ? <span className="text-xs font-medium text-slate-600">{item.actorName}</span> : null}
                          </div>
                          <time className="shrink-0 text-[11px] text-slate-400">{timeStr}</time>
                        </div>

                        <button
                          type="button"
                          onClick={() => props.onOpenNotification && props.onOpenNotification(item)}
                          className={`block text-left text-sm ${item.read ? 'font-medium text-slate-700' : 'font-semibold text-slate-900'}`}
                        >
                          {item.title}
                        </button>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.message}</p>

                        <div className="mt-2 flex items-center gap-3 text-xs">
                          {item.actionLabel && item.actionHref ? (
                            <a href={item.actionHref} className="font-medium text-sky-700 hover:underline">
                              {item.actionLabel}
                            </a>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => {
                              if (item.read) {
                                if (props.onMarkUnread) props.onMarkUnread([item.id]);
                              } else {
                                if (props.onMarkRead) props.onMarkRead([item.id]);
                              }
                            }}
                            className="text-slate-500 hover:text-slate-800"
                          >
                            {item.read ? 'Mark unread' : 'Mark read'}
                          </button>
                          <button
                            type="button"
                            onClick={() => props.onArchive && props.onArchive([item.id])}
                            className="text-slate-500 hover:text-rose-700"
                          >
                            Archive
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
};
