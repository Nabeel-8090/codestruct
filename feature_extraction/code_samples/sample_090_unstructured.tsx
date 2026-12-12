import React, { useState } from 'react';

export const ProjectTimelineBoard = (props: any) => {
  const [query, setQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [memberFilter, setMemberFilter] = useState<string>('all');
  const [scale, setScale] = useState<string>('day');
  const [drawerTaskId, setDrawerTaskId] = useState<any>(null);
  const [depPick, setDepPick] = useState<string>('');
  const [depErr, setDepErr] = useState<string>('');

  const tasks: any[] = Array.isArray(props.tasks) ? props.tasks : [];
  const assignees: any[] = Array.isArray(props.assignees) ? props.assignees : [];
  const spanDays: number = props.totalSpanDays > 0 ? props.totalSpanDays : 14;
  const startMs = new Date(props.sprintStartDate || Date.now()).getTime();

  const visibleTasks = tasks.filter((t: any) => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (memberFilter !== 'all' && t.assigneeId !== memberFilter) return false;
    if (query.trim() !== '' && (t.title || '').toLowerCase().indexOf(query.trim().toLowerCase()) === -1) {
      return false;
    }
    return true;
  });

  const activeTask = tasks.find((t: any) => t.id === drawerTaskId) || null;
  const step = scale === 'week' ? 7 : 1;
  const ticks: any[] = [];
  for (let d = 0; d < spanDays; d += step) {
    if (scale === 'week') {
      ticks.push({ key: d, label: 'Wk ' + (Math.floor(d / 7) + 1) });
    } else {
      const dt = new Date(startMs + d * 86400000);
      ticks.push({ key: d, label: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) });
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
        <div>
          <h1 className="text-base font-semibold text-slate-900">{props.projectTitle || 'Project Timeline'}</h1>
          <p className="text-xs text-slate-500">{visibleTasks.length} scheduled tasks</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tasks..."
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="all">All statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="blocked">Blocked</option>
            <option value="done">Done</option>
          </select>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setScale('day')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${scale === 'day' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
            >
              day
            </button>
            <button
              type="button"
              onClick={() => setScale('week')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${scale === 'week' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
            >
              week
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600">Team Workload</h2>
          {memberFilter !== 'all' ? (
            <button type="button" onClick={() => setMemberFilter('all')} className="text-xs font-medium text-sky-700">
              Show all assignees
            </button>
          ) : null}
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {assignees.map((m: any) => {
            let hrs = 0;
            let cnt = 0;
            for (let i = 0; i < tasks.length; i++) {
              if (tasks[i].assigneeId === m.id && tasks[i].status !== 'done') {
                hrs += Number(tasks[i].estimatedHours || 0);
                cnt += 1;
              }
            }
            const cap = Number(m.weeklyCapacityHours || 40);
            const pct = Math.round((hrs / cap) * 100);
            const barW = pct > 100 ? 100 : pct < 0 ? 0 : pct;

            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMemberFilter(memberFilter === m.id ? 'all' : m.id)}
                className={`rounded-lg border bg-white p-3 text-left ${
                  memberFilter === m.id ? 'border-slate-900 ring-1 ring-slate-900' : 'border-slate-200'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-[11px] font-semibold text-white">
                      {m.avatarInitials || '??'}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{m.name}</p>
                      <p className="text-[11px] text-slate-500">{m.role}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold ${pct > 100 ? 'text-rose-600' : 'text-slate-700'}`}>{pct}%</span>
                </div>
                <div className="mb-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full ${pct > 100 ? 'bg-rose-600' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${barW}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>{hrs}h / {cap}h</span>
                  <span>{cnt} active</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-12 border-b border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-500">
        <div className="col-span-4 border-r border-slate-200 px-4 py-2">Task & Dependency Count</div>
        <div className="col-span-8 flex">
          {ticks.map((tk: any) => (
            <div key={tk.key} className="flex-1 border-r border-slate-100 px-1.5 py-2 text-center">
              {tk.label}
            </div>
          ))}
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {visibleTasks.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">No tasks match the current timeline filters.</div>
        ) : (
          visibleTasks.map((t: any) => {
            const person = assignees.find((a: any) => a.id === t.assigneeId);
            const deps: any[] = Array.isArray(t.dependsOnIds) ? t.dependsOnIds : [];
            let waiting = false;
            for (let j = 0; j < deps.length; j++) {
              const found = tasks.find((x: any) => x.id === deps[j]);
              if (!found || found.status !== 'done') {
                waiting = true;
              }
            }
            const left = Math.max(0, Math.min(100, Math.round((t.startDayOffset / spanDays) * 100)));
            const width = Math.max(4, Math.min(100 - left, Math.round((t.durationDays / spanDays) * 100)));

            return (
              <div
                key={t.id}
                onClick={() => {
                  setDrawerTaskId(t.id);
                  setDepPick('');
                  setDepErr('');
                }}
                className={`grid cursor-pointer grid-cols-12 items-center border-b border-slate-100 ${
                  drawerTaskId === t.id ? 'bg-sky-50/70' : 'bg-white hover:bg-slate-50'
                }`}
              >
                <div className="col-span-4 flex items-center justify-between gap-2 border-r border-slate-100 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-900">
                      {t.milestone ? '◆ ' : ''}
                      {t.title}
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                          t.status === 'done'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : t.status === 'blocked'
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : t.status === 'in_progress'
                                ? 'border-sky-200 bg-sky-50 text-sky-700'
                                : 'border-slate-200 bg-slate-100 text-slate-700'
                        }`}
                      >
                        {t.status === 'in_progress'
                          ? 'In Progress'
                          : t.status === 'blocked'
                            ? 'Blocked'
                            : t.status === 'done'
                              ? 'Done'
                              : 'To Do'}
                      </span>
                      {waiting ? (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                          Waiting on deps
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {deps.length > 0 ? <span className="text-[11px] text-slate-400">{deps.length} deps</span> : null}
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-700">
                      {person ? person.avatarInitials : '??'}
                    </span>
                  </div>
                </div>

                <div className="col-span-8 relative h-10 px-2">
                  <div
                    className={`absolute top-2.5 flex h-5 items-center rounded-md px-2 text-[10px] font-medium text-white shadow-sm ${
                      t.status === 'done'
                        ? 'bg-emerald-500'
                        : t.status === 'blocked'
                          ? 'bg-rose-500'
                          : t.status === 'in_progress'
                            ? 'bg-sky-500'
                            : 'bg-slate-400'
                    }`}
                    style={{ left: `${left}%`, width: `${width}%` }}
                  >
                    <span className="truncate">{t.estimatedHours}h</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {activeTask ? (
        <aside className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <span
                className={`inline-block rounded px-2 py-0.5 text-[11px] font-medium capitalize ${
                  activeTask.priority === 'critical'
                    ? 'bg-rose-100 text-rose-800'
                    : activeTask.priority === 'high'
                      ? 'bg-orange-50 text-orange-700'
                      : activeTask.priority === 'medium'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                }`}
              >
                {activeTask.priority} priority
              </span>
              <h3 className="mt-1.5 text-base font-semibold text-slate-900">{activeTask.title}</h3>
              <p className="text-xs text-slate-500">
                {new Date(startMs + activeTask.startDayOffset * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}{' '}
                –{' '}
                {new Date(startMs + (activeTask.startDayOffset + activeTask.durationDays) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}{' '}
                · {activeTask.estimatedHours}h
              </p>
            </div>
            <button type="button" onClick={() => setDrawerTaskId(null)} className="rounded px-2 py-1 text-xs font-medium text-slate-500">
              Close
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Status</label>
                <select
                  value={activeTask.status}
                  onChange={(e) => props.onUpdateTaskStatus && props.onUpdateTaskStatus(activeTask.id, e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="blocked">Blocked</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Assignee</label>
                <select
                  value={activeTask.assigneeId}
                  onChange={(e) => props.onReassignTask && props.onReassignTask(activeTask.id, e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                >
                  {assignees.map((m: any) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <h4 className="mb-1.5 text-xs font-semibold text-slate-700">Blocked by (Upstream)</h4>
              {!activeTask.dependsOnIds || activeTask.dependsOnIds.length === 0 ? (
                <p className="rounded-md border border-dashed border-slate-200 px-3 py-2 text-xs text-slate-400">
                  No upstream prerequisites.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {activeTask.dependsOnIds.map((upId: string) => {
                    const up = tasks.find((x: any) => x.id === upId);
                    if (!up) return null;
                    return (
                      <li key={up.id} className="flex items-center justify-between gap-2 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs">
                        <button type="button" onClick={() => setDrawerTaskId(up.id)} className="truncate text-left font-medium text-slate-800 hover:underline">
                          {up.title}
                        </button>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] ${
                              up.status === 'done'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : up.status === 'blocked'
                                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                                  : up.status === 'in_progress'
                                    ? 'border-sky-200 bg-sky-50 text-sky-700'
                                    : 'border-slate-200 bg-slate-100 text-slate-700'
                            }`}
                          >
                            {up.status === 'in_progress'
                              ? 'In Progress'
                              : up.status === 'blocked'
                                ? 'Blocked'
                                : up.status === 'done'
                                  ? 'Done'
                                  : 'To Do'}
                          </span>
                          <button
                            type="button"
                            onClick={() => props.onRemoveDependency && props.onRemoveDependency(activeTask.id, up.id)}
                            className="text-slate-400 hover:text-rose-600"
                          >
                            Remove
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Add prerequisite task</label>
              <div className="flex gap-2">
                <select
                  value={depPick}
                  onChange={(e) => {
                    setDepPick(e.target.value);
                    setDepErr('');
                  }}
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="">Select task...</option>
                  {tasks
                    .filter((c: any) => c.id !== activeTask.id && (!activeTask.dependsOnIds || activeTask.dependsOnIds.indexOf(c.id) === -1))
                    .map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  disabled={!depPick}
                  onClick={() => {
                    if (!depPick) return;
                    const seen: any = {};
                    const stack = [depPick];
                    let hasLoop = depPick === activeTask.id;
                    while (stack.length > 0 && !hasLoop) {
                      const cur = stack.pop();
                      if (!cur || seen[cur]) continue;
                      if (cur === activeTask.id) {
                        hasLoop = true;
                        break;
                      }
                      seen[cur] = true;
                      const found = tasks.find((x: any) => x.id === cur);
                      if (found && Array.isArray(found.dependsOnIds)) {
                        for (let k = 0; k < found.dependsOnIds.length; k++) {
                          stack.push(found.dependsOnIds[k]);
                        }
                      }
                    }
                    if (hasLoop) {
                      setDepErr('Cannot add dependency because it creates a circular chain.');
                      return;
                    }
                    setDepErr('');
                    if (props.onAddDependency) props.onAddDependency(activeTask.id, depPick);
                    setDepPick('');
                  }}
                  className="shrink-0 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
                >
                  Add
                </button>
              </div>
              {depErr ? <p className="mt-1.5 text-xs text-rose-600">{depErr}</p> : null}
            </div>

            <div>
              <h4 className="mb-1.5 text-xs font-semibold text-slate-700">Blocking (Downstream)</h4>
              {tasks.filter((x: any) => Array.isArray(x.dependsOnIds) && x.dependsOnIds.indexOf(activeTask.id) !== -1).length === 0 ? (
                <p className="rounded-md border border-dashed border-slate-200 px-3 py-2 text-xs text-slate-400">
                  No tasks depend on this item.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {tasks
                    .filter((x: any) => Array.isArray(x.dependsOnIds) && x.dependsOnIds.indexOf(activeTask.id) !== -1)
                    .map((down: any) => (
                      <li key={down.id} className="flex items-center justify-between gap-2 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs">
                        <button type="button" onClick={() => setDrawerTaskId(down.id)} className="truncate text-left font-medium text-slate-800 hover:underline">
                          {down.title}
                        </button>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] ${
                            down.status === 'done'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : down.status === 'blocked'
                                ? 'border-rose-200 bg-rose-50 text-rose-700'
                                : down.status === 'in_progress'
                                  ? 'border-sky-200 bg-sky-50 text-sky-700'
                                  : 'border-slate-200 bg-slate-100 text-slate-700'
                          }`}
                        >
                          {down.status === 'in_progress'
                            ? 'In Progress'
                            : down.status === 'blocked'
                              ? 'Blocked'
                              : down.status === 'done'
                                ? 'Done'
                                : 'To Do'}
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        </aside>
      ) : null}
    </div>
  );
};
