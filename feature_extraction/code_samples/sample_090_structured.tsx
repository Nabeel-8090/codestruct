import React, { useMemo, useState } from 'react';

export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type TimelineScale = 'day' | 'week';

export interface AssigneeProfile {
  id: string;
  name: string;
  role: string;
  weeklyCapacityHours: number;
  avatarInitials: string;
}

export interface TimelineTask {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  startDayOffset: number;
  durationDays: number;
  estimatedHours: number;
  dependsOnIds: string[];
  milestone?: boolean;
}

export interface ProjectTimelineBoardProps {
  projectTitle: string;
  sprintStartDate: string;
  totalSpanDays: number;
  tasks: TimelineTask[];
  assignees: AssigneeProfile[];
  onUpdateTaskStatus: (taskId: string, nextStatus: TaskStatus) => void;
  onReassignTask: (taskId: string, nextAssigneeId: string) => void;
  onAddDependency: (taskId: string, upstreamTaskId: string) => void;
  onRemoveDependency: (taskId: string, upstreamTaskId: string) => void;
}

interface WorkloadSummary {
  assignee: AssigneeProfile;
  activeHours: number;
  taskCount: number;
  utilizationPct: number;
  loadLevel: 'steady' | 'heavy' | 'overloaded';
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  blocked: 'Blocked',
  done: 'Done',
};

const STATUS_PILL_CLASSES: Record<TaskStatus, string> = {
  todo: 'bg-slate-100 text-slate-700 border-slate-200',
  in_progress: 'bg-sky-50 text-sky-700 border-sky-200',
  blocked: 'bg-rose-50 text-rose-700 border-rose-200',
  done: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const BAR_COLOR_CLASSES: Record<TaskStatus, string> = {
  todo: 'bg-slate-400',
  in_progress: 'bg-sky-500',
  blocked: 'bg-rose-500',
  done: 'bg-emerald-500',
};

const PRIORITY_PILL_CLASSES: Record<TaskPriority, string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-amber-50 text-amber-700',
  high: 'bg-orange-50 text-orange-700',
  critical: 'bg-rose-100 text-rose-800',
};

const LOAD_BAR_CLASSES: Record<WorkloadSummary['loadLevel'], string> = {
  steady: 'bg-emerald-500',
  heavy: 'bg-amber-500',
  overloaded: 'bg-rose-600',
};

const MS_PER_DAY = 86_400_000;

function formatTimelineDate(baseIso: string, offsetDays: number): string {
  const target = new Date(new Date(baseIso).getTime() + offsetDays * MS_PER_DAY);
  return target.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function wouldCreateCycle(taskMap: Map<string, TimelineTask>, taskId: string, candidateParentId: string): boolean {
  if (taskId === candidateParentId) return true;
  const visited = new Set<string>();
  const stack = [candidateParentId];
  while (stack.length > 0) {
    const currentId = stack.pop();
    if (!currentId || visited.has(currentId)) continue;
    if (currentId === taskId) return true;
    visited.add(currentId);
    const node = taskMap.get(currentId);
    if (node) stack.push(...node.dependsOnIds);
  }
  return false;
}

function computeWorkloadSummaries(assignees: AssigneeProfile[], tasks: TimelineTask[]): WorkloadSummary[] {
  const hoursByAssignee = new Map<string, { hours: number; count: number }>();
  for (const task of tasks) {
    if (task.status === 'done') continue;
    const entry = hoursByAssignee.get(task.assigneeId) ?? { hours: 0, count: 0 };
    entry.hours += task.estimatedHours;
    entry.count += 1;
    hoursByAssignee.set(task.assigneeId, entry);
  }
  return assignees.map((assignee) => {
    const stats = hoursByAssignee.get(assignee.id) ?? { hours: 0, count: 0 };
    const ratio = assignee.weeklyCapacityHours > 0 ? (stats.hours / assignee.weeklyCapacityHours) * 100 : 0;
    const utilizationPct = Math.round(ratio);
    const loadLevel: WorkloadSummary['loadLevel'] = utilizationPct > 100 ? 'overloaded' : utilizationPct >= 80 ? 'heavy' : 'steady';
    return { assignee, activeHours: stats.hours, taskCount: stats.count, utilizationPct, loadLevel };
  });
}

function useTimelineBoardState(tasks: TimelineTask[]) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [scale, setScale] = useState<TimelineScale>('day');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (assigneeFilter !== 'all' && task.assigneeId !== assigneeFilter) return false;
      if (q && !task.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, searchQuery, statusFilter, assigneeFilter]);

  const toggleAssigneeFilter = (assigneeId: string) => setAssigneeFilter((prev) => (prev === assigneeId ? 'all' : assigneeId));

  return { searchQuery, setSearchQuery, statusFilter, setStatusFilter, assigneeFilter, toggleAssigneeFilter, scale, setScale, selectedTaskId, setSelectedTaskId, filteredTasks };
}

const TimelineToolbar: React.FC<{
  projectTitle: string;
  taskCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: TaskStatus | 'all';
  onStatusFilterChange: (value: TaskStatus | 'all') => void;
  scale: TimelineScale;
  onScaleChange: (value: TimelineScale) => void;
}> = ({ projectTitle, taskCount, searchQuery, onSearchChange, statusFilter, onStatusFilterChange, scale, onScaleChange }) => (
  <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
    <div>
      <h1 className="text-base font-semibold text-slate-900">{projectTitle}</h1>
      <p className="text-xs text-slate-500">{taskCount} scheduled tasks</p>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="search"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Filter tasks..."
        aria-label="Filter timeline tasks"
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 focus:border-slate-500 focus:outline-none"
      />
      <select
        value={statusFilter}
        onChange={(e) => onStatusFilterChange(e.target.value as TaskStatus | 'all')}
        aria-label="Filter by status"
        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
      >
        <option value="all">All statuses</option>
        {(Object.keys(STATUS_LABELS) as TaskStatus[]).map((status) => (
          <option key={status} value={status}>{STATUS_LABELS[status]}</option>
        ))}
      </select>
      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
        {(['day', 'week'] as TimelineScale[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onScaleChange(mode)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize ${scale === mode ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {mode}
          </button>
        ))}
      </div>
    </div>
  </header>
);

const AssigneeWorkloadStrip: React.FC<{
  summaries: WorkloadSummary[];
  activeAssigneeFilter: string;
  onToggleAssignee: (assigneeId: string) => void;
}> = ({ summaries, activeAssigneeFilter, onToggleAssignee }) => (
  <section aria-label="Assignee workload" className="border-b border-slate-200 bg-slate-50 px-5 py-3">
    <div className="mb-2 flex items-center justify-between">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600">Team Workload</h2>
      {activeAssigneeFilter !== 'all' && (
        <button type="button" onClick={() => onToggleAssignee(activeAssigneeFilter)} className="text-xs font-medium text-sky-700 hover:underline">
          Show all assignees
        </button>
      )}
    </div>
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      {summaries.map(({ assignee, activeHours, taskCount, utilizationPct, loadLevel }) => {
        const isSelected = activeAssigneeFilter === assignee.id;
        return (
          <button
            key={assignee.id}
            type="button"
            onClick={() => onToggleAssignee(assignee.id)}
            className={`rounded-lg border bg-white p-3 text-left transition-all ${isSelected ? 'border-slate-900 ring-1 ring-slate-900' : 'border-slate-200 hover:border-slate-300'}`}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-[11px] font-semibold text-white">{assignee.avatarInitials}</span>
                <div>
                  <p className="text-xs font-semibold text-slate-900">{assignee.name}</p>
                  <p className="text-[11px] text-slate-500">{assignee.role}</p>
                </div>
              </div>
              <span className={`text-xs font-semibold ${loadLevel === 'overloaded' ? 'text-rose-600' : 'text-slate-700'}`}>{utilizationPct}%</span>
            </div>
            <div className="mb-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full ${LOAD_BAR_CLASSES[loadLevel]}`} style={{ width: `${clampPercent(utilizationPct)}%` }} />
            </div>
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>{activeHours}h / {assignee.weeklyCapacityHours}h</span>
              <span>{taskCount} active</span>
            </div>
          </button>
        );
      })}
    </div>
  </section>
);

const TimelineAxis: React.FC<{ sprintStartDate: string; totalSpanDays: number; scale: TimelineScale }> = ({ sprintStartDate, totalSpanDays, scale }) => {
  const step = scale === 'week' ? 7 : 1;
  const ticks = useMemo(() => {
    const labels: Array<{ offset: number; label: string }> = [];
    for (let day = 0; day < totalSpanDays; day += step) {
      labels.push({
        offset: day,
        label: scale === 'week' ? `Wk ${Math.floor(day / 7) + 1}` : formatTimelineDate(sprintStartDate, day),
      });
    }
    return labels;
  }, [sprintStartDate, totalSpanDays, scale, step]);

  return (
    <div className="grid grid-cols-12 border-b border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-500">
      <div className="col-span-4 border-r border-slate-200 px-4 py-2">Task & Dependency Count</div>
      <div className="col-span-8 flex">
        {ticks.map((tick) => (
          <div key={tick.offset} className="flex-1 border-r border-slate-100 px-1.5 py-2 text-center">{tick.label}</div>
        ))}
      </div>
    </div>
  );
};

const TimelineTaskRow: React.FC<{
  task: TimelineTask;
  assignee?: AssigneeProfile;
  totalSpanDays: number;
  hasIncompleteBlocker: boolean;
  isSelected: boolean;
  onSelect: (taskId: string) => void;
}> = ({ task, assignee, totalSpanDays, hasIncompleteBlocker, isSelected, onSelect }) => {
  const safeSpan = Math.max(1, totalSpanDays);
  const leftPct = clampPercent((task.startDayOffset / safeSpan) * 100);
  const widthPct = Math.max(4, clampPercent((task.durationDays / safeSpan) * 100));

  return (
    <div
      onClick={() => onSelect(task.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(task.id);
        }
      }}
      className={`grid cursor-pointer grid-cols-12 items-center border-b border-slate-100 transition-colors ${isSelected ? 'bg-sky-50/70' : 'bg-white hover:bg-slate-50'}`}
    >
      <div className="col-span-4 flex items-center justify-between gap-2 border-r border-slate-100 px-4 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-slate-900">{task.milestone ? '◆ ' : ''}{task.title}</p>
          <div className="mt-1 flex items-center gap-1.5">
            <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${STATUS_PILL_CLASSES[task.status]}`}>{STATUS_LABELS[task.status]}</span>
            {hasIncompleteBlocker && (
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">Waiting on deps</span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {task.dependsOnIds.length > 0 && <span className="text-[11px] text-slate-400">{task.dependsOnIds.length} deps</span>}
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-700">
            {assignee?.avatarInitials ?? '??'}
          </span>
        </div>
      </div>
      <div className="col-span-8 relative h-10 px-2">
        <div
          className={`absolute top-2.5 flex h-5 items-center rounded-md px-2 text-[10px] font-medium text-white shadow-sm ${BAR_COLOR_CLASSES[task.status]}`}
          style={{ left: `${leftPct}%`, width: `${Math.min(100 - leftPct, widthPct)}%` }}
          title={`${task.title} (${task.estimatedHours}h)`}
        >
          <span className="truncate">{task.estimatedHours}h</span>
        </div>
      </div>
    </div>
  );
};

const DependencyRelationList: React.FC<{
  heading: string;
  emptyText: string;
  items: TimelineTask[];
  onSelectTask: (taskId: string) => void;
  onRemove?: (relatedTaskId: string) => void;
}> = ({ heading, emptyText, items, onSelectTask, onRemove }) => (
  <div>
    <h4 className="mb-1.5 text-xs font-semibold text-slate-700">{heading}</h4>
    {items.length === 0 ? (
      <p className="rounded-md border border-dashed border-slate-200 px-3 py-2 text-xs text-slate-400">{emptyText}</p>
    ) : (
      <ul className="space-y-1.5">
        {items.map((dep) => (
          <li key={dep.id} className="flex items-center justify-between gap-2 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs">
            <button type="button" onClick={() => onSelectTask(dep.id)} className="truncate text-left font-medium text-slate-800 hover:underline">{dep.title}</button>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className={`rounded border px-1.5 py-0.5 text-[10px] ${STATUS_PILL_CLASSES[dep.status]}`}>{STATUS_LABELS[dep.status]}</span>
              {onRemove && (
                <button type="button" onClick={() => onRemove(dep.id)} className="text-slate-400 hover:text-rose-600">Remove</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    )}
  </div>
);

const TaskDependencyDrawer: React.FC<{
  task: TimelineTask | null;
  allTasks: TimelineTask[];
  taskMap: Map<string, TimelineTask>;
  assignees: AssigneeProfile[];
  sprintStartDate: string;
  onClose: () => void;
  onSelectTask: (taskId: string) => void;
  onUpdateStatus: (taskId: string, status: TaskStatus) => void;
  onReassign: (taskId: string, assigneeId: string) => void;
  onAddDependency: (taskId: string, upstreamId: string) => void;
  onRemoveDependency: (taskId: string, upstreamId: string) => void;
}> = ({ task, allTasks, taskMap, assignees, sprintStartDate, onClose, onSelectTask, onUpdateStatus, onReassign, onAddDependency, onRemoveDependency }) => {
  const [candidateParentId, setCandidateParentId] = useState('');
  const [cycleWarning, setCycleWarning] = useState('');

  if (!task) return null;

  const upstreamTasks = task.dependsOnIds.map((id) => taskMap.get(id)).filter((item): item is TimelineTask => Boolean(item));
  const downstreamTasks = allTasks.filter((other) => other.dependsOnIds.includes(task.id));
  const availableUpstream = allTasks.filter((other) => other.id !== task.id && !task.dependsOnIds.includes(other.id));

  const handleLinkDependency = () => {
    if (!candidateParentId) return;
    if (wouldCreateCycle(taskMap, task.id, candidateParentId)) {
      setCycleWarning('Cannot add dependency because it creates a circular chain.');
      return;
    }
    setCycleWarning('');
    onAddDependency(task.id, candidateParentId);
    setCandidateParentId('');
  };

  return (
    <aside aria-label="Task dependency details" className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-medium capitalize ${PRIORITY_PILL_CLASSES[task.priority]}`}>{task.priority} priority</span>
          <h3 className="mt-1.5 text-base font-semibold text-slate-900">{task.title}</h3>
          <p className="text-xs text-slate-500">
            {formatTimelineDate(sprintStartDate, task.startDayOffset)} – {formatTimelineDate(sprintStartDate, task.startDayOffset + task.durationDays)} · {task.estimatedHours}h
          </p>
        </div>
        <button type="button" onClick={onClose} className="rounded px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100">Close</button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Status</label>
            <select value={task.status} onChange={(e) => onUpdateStatus(task.id, e.target.value as TaskStatus)} className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs">
              {(Object.keys(STATUS_LABELS) as TaskStatus[]).map((status) => (
                <option key={status} value={status}>{STATUS_LABELS[status]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Assignee</label>
            <select value={task.assigneeId} onChange={(e) => onReassign(task.id, e.target.value)} className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs">
              {assignees.map((member) => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
          </div>
        </div>

        <DependencyRelationList
          heading="Blocked by (Upstream)"
          emptyText="No upstream prerequisites."
          items={upstreamTasks}
          onSelectTask={onSelectTask}
          onRemove={(upstreamId) => onRemoveDependency(task.id, upstreamId)}
        />

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <label className="mb-1.5 block text-xs font-medium text-slate-700">Add prerequisite task</label>
          <div className="flex gap-2">
            <select
              value={candidateParentId}
              onChange={(e) => {
                setCandidateParentId(e.target.value);
                setCycleWarning('');
              }}
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="">Select task...</option>
              {availableUpstream.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>{candidate.title}</option>
              ))}
            </select>
            <button type="button" disabled={!candidateParentId} onClick={handleLinkDependency} className="shrink-0 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40">
              Add
            </button>
          </div>
          {cycleWarning && <p className="mt-1.5 text-xs text-rose-600">{cycleWarning}</p>}
        </div>

        <DependencyRelationList
          heading="Blocking (Downstream)"
          emptyText="No tasks depend on this item."
          items={downstreamTasks}
          onSelectTask={onSelectTask}
        />
      </div>
    </aside>
  );
};

export const ProjectTimelineBoard: React.FC<ProjectTimelineBoardProps> = ({
  projectTitle,
  sprintStartDate,
  totalSpanDays,
  tasks,
  assignees,
  onUpdateTaskStatus,
  onReassignTask,
  onAddDependency,
  onRemoveDependency,
}) => {
  const { searchQuery, setSearchQuery, statusFilter, setStatusFilter, assigneeFilter, toggleAssigneeFilter, scale, setScale, selectedTaskId, setSelectedTaskId, filteredTasks } = useTimelineBoardState(tasks);

  const taskMap = useMemo(() => new Map(tasks.map((task) => [task.id, task])), [tasks]);
  const assigneeMap = useMemo(() => new Map(assignees.map((member) => [member.id, member])), [assignees]);
  const workloadSummaries = useMemo(() => computeWorkloadSummaries(assignees, tasks), [assignees, tasks]);
  const selectedTask = selectedTaskId ? taskMap.get(selectedTaskId) ?? null : null;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <TimelineToolbar
        projectTitle={projectTitle}
        taskCount={filteredTasks.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        scale={scale}
        onScaleChange={setScale}
      />
      <AssigneeWorkloadStrip summaries={workloadSummaries} activeAssigneeFilter={assigneeFilter} onToggleAssignee={toggleAssigneeFilter} />
      <TimelineAxis sprintStartDate={sprintStartDate} totalSpanDays={totalSpanDays} scale={scale} />
      <div className="divide-y divide-slate-100">
        {filteredTasks.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">No tasks match the current timeline filters.</div>
        ) : (
          filteredTasks.map((task) => (
            <TimelineTaskRow
              key={task.id}
              task={task}
              assignee={assigneeMap.get(task.assigneeId)}
              totalSpanDays={totalSpanDays}
              hasIncompleteBlocker={task.dependsOnIds.some((depId) => taskMap.get(depId)?.status !== 'done')}
              isSelected={task.id === selectedTaskId}
              onSelect={setSelectedTaskId}
            />
          ))
        )}
      </div>
      <TaskDependencyDrawer
        task={selectedTask}
        allTasks={tasks}
        taskMap={taskMap}
        assignees={assignees}
        sprintStartDate={sprintStartDate}
        onClose={() => setSelectedTaskId(null)}
        onSelectTask={setSelectedTaskId}
        onUpdateStatus={onUpdateTaskStatus}
        onReassign={onReassignTask}
        onAddDependency={onAddDependency}
        onRemoveDependency={onRemoveDependency}
      />
    </div>
  );
};
