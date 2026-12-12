import React, { useMemo, useState } from 'react';

const COLUMNS = [
  { id: 'backlog', title: 'Backlog', accent: '#6b7280' },
  { id: 'in_progress', title: 'In Progress', accent: '#2563eb' },
  { id: 'review', title: 'In Review', accent: '#d97706' },
  { id: 'done', title: 'Completed', accent: '#059669' },
];

const PRIORITY_META = {
  high: { label: 'High', bg: '#fee2e2', fg: '#991b1b', rank: 3 },
  medium: { label: 'Medium', bg: '#fef3c7', fg: '#92400e', rank: 2 },
  low: { label: 'Low', bg: '#e0f2fe', fg: '#075985', rank: 1 },
};

const PRIORITY_FILTERS = ['all', 'high', 'medium', 'low'];

function getAdjacentColumnId(currentStatus, direction) {
  const index = COLUMNS.findIndex((col) => col.id === currentStatus);
  if (index === -1) return currentStatus;
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= COLUMNS.length) return currentStatus;
  return COLUMNS[targetIndex].id;
}

function PriorityChip({ priority }) {
  const meta = PRIORITY_META[priority] || PRIORITY_META.medium;
  return (
    <span
      style={{
        backgroundColor: meta.bg,
        color: meta.fg,
        fontSize: '11px',
        fontWeight: 600,
        padding: '2px 8px',
        borderRadius: '9999px',
      }}
    >
      {meta.label}
    </span>
  );
}

function BoardToolbar({
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  sortByPriority,
  onToggleSort,
  totalVisible,
}) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filter tasks by title or assignee..."
          aria-label="Filter tasks"
          style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', minWidth: '240px', fontSize: '14px' }}
        />
        <div role="group" aria-label="Priority filter" style={{ display: 'flex', gap: '6px' }}>
          {PRIORITY_FILTERS.map((level) => {
            const active = priorityFilter === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => onPriorityChange(level)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: active ? '1px solid #1d4ed8' : '1px solid #d1d5db',
                  backgroundColor: active ? '#dbeafe' : '#ffffff',
                  color: active ? '#1e40af' : '#374151',
                  fontSize: '13px',
                  fontWeight: active ? 600 : 400,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                }}
              >
                {level}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '13px', color: '#4b5563' }}>{totalVisible} tasks shown</span>
        <button
          type="button"
          onClick={onToggleSort}
          style={{
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1px solid #d1d5db',
            backgroundColor: sortByPriority ? '#f3f4f6' : '#ffffff',
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          {sortByPriority ? 'Sorted: Priority' : 'Sorted: Default'}
        </button>
      </div>
    </div>
  );
}

function QuickCreateForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('backlog');

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    onCreate({
      id: `task-${Date.now()}`,
      title: trimmedTitle,
      assignee: assignee.trim() || 'Unassigned',
      priority,
      status,
    });
    setTitle('');
    setAssignee('');
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        padding: '12px',
        marginBottom: '18px',
        backgroundColor: '#f9fafb',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
      }}
    >
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="New task title"
        aria-label="New task title"
        style={{ flex: '2 1 200px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}
      />
      <input
        type="text"
        value={assignee}
        onChange={(e) => setAssignee(e.target.value)}
        placeholder="Assignee"
        aria-label="Task assignee"
        style={{ flex: '1 1 130px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}
      />
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
        aria-label="New task priority"
        style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}
      >
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        aria-label="New task column"
        style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}
      >
        {COLUMNS.map((col) => (
          <option key={col.id} value={col.id}>
            {col.title}
          </option>
        ))}
      </select>
      <button
        type="submit"
        style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', backgroundColor: '#2563eb', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}
      >
        Add Task
      </button>
    </form>
  );
}

function TaskCard({ task, canMoveLeft, canMoveRight, onMove, onDelete }) {
  return (
    <article
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#111827' }}>{task.title}</h4>
        <PriorityChip priority={task.priority} />
      </div>
      <div style={{ fontSize: '12px', color: '#6b7280' }}>Owner: {task.assignee}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid #f3f4f6' }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            disabled={!canMoveLeft}
            onClick={() => onMove(task.id, -1)}
            aria-label={`Move ${task.title} back`}
            style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', cursor: canMoveLeft ? 'pointer' : 'not-allowed', opacity: canMoveLeft ? 1 : 0.4 }}
          >
            Prev
          </button>
          <button
            type="button"
            disabled={!canMoveRight}
            onClick={() => onMove(task.id, 1)}
            aria-label={`Move ${task.title} forward`}
            style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', cursor: canMoveRight ? 'pointer' : 'not-allowed', opacity: canMoveRight ? 1 : 0.4 }}
          >
            Next
          </button>
        </div>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Remove ${task.title}`}
          style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: 'none', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}
        >
          Remove
        </button>
      </div>
    </article>
  );
}

function KanbanColumn({ column, columnIndex, totalColumns, tasks, onMoveTask, onDeleteTask }) {
  return (
    <section
      aria-label={column.title}
      style={{
        flex: '1 1 240px',
        backgroundColor: '#f3f4f6',
        borderRadius: '10px',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        minHeight: '280px',
      }}
    >
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `2px solid ${column.accent}`, paddingBottom: '8px' }}>
        <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#111827' }}>{column.title}</h3>
        <span style={{ fontSize: '12px', fontWeight: 600, backgroundColor: '#e5e7eb', color: '#374151', padding: '2px 8px', borderRadius: '9999px' }}>
          {tasks.length}
        </span>
      </header>
      {tasks.length === 0 ? (
        <p style={{ margin: '12px 0', fontSize: '13px', color: '#6b7280', textAlign: 'center' }}>No tasks in column</p>
      ) : (
        tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            canMoveLeft={columnIndex > 0}
            canMoveRight={columnIndex < totalColumns - 1}
            onMove={onMoveTask}
            onDelete={onDeleteTask}
          />
        ))
      )}
    </section>
  );
}

export function KanbanBoard({ initialTasks = [] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortByPriority, setSortByPriority] = useState(false);

  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = tasks.filter((task) => {
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      const matchesText =
        !query ||
        task.title.toLowerCase().includes(query) ||
        (task.assignee || '').toLowerCase().includes(query);
      return matchesPriority && matchesText;
    });

    if (!sortByPriority) return filtered;
    return [...filtered].sort((a, b) => (PRIORITY_META[b.priority]?.rank || 0) - (PRIORITY_META[a.priority]?.rank || 0));
  }, [tasks, searchQuery, priorityFilter, sortByPriority]);

  function handleCreateTask(newTask) {
    setTasks((prev) => [newTask, ...prev]);
  }

  function handleMoveTask(taskId, direction) {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, status: getAdjacentColumnId(task.status, direction) } : task))
    );
  }

  function handleDeleteTask(taskId) {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  }

  return (
    <div style={{ padding: '16px', fontFamily: 'system-ui, sans-serif' }}>
      <BoardToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        sortByPriority={sortByPriority}
        onToggleSort={() => setSortByPriority((prev) => !prev)}
        totalVisible={visibleTasks.length}
      />
      <QuickCreateForm onCreate={handleCreateTask} />
      <div style={{ display: 'flex', gap: '14px', overflowX: 'auto', alignItems: 'flex-start' }}>
        {COLUMNS.map((column, index) => (
          <KanbanColumn
            key={column.id}
            column={column}
            columnIndex={index}
            totalColumns={COLUMNS.length}
            tasks={visibleTasks.filter((task) => task.status === column.id)}
            onMoveTask={handleMoveTask}
            onDeleteTask={handleDeleteTask}
          />
        ))}
      </div>
    </div>
  );
}
