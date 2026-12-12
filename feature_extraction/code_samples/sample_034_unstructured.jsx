import React, { useState } from 'react';

export function KanbanBoard(props) {
  const [items, setItems] = useState(props.initialTasks || []);
  const [filterText, setFilterText] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [sortMode, setSortMode] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftOwner, setDraftOwner] = useState('');
  const [draftPriority, setDraftPriority] = useState('medium');
  const [draftCol, setDraftCol] = useState('backlog');

  const q = filterText.trim().toLowerCase();
  const filtered = [];
  for (let i = 0; i < items.length; i += 1) {
    const t = items[i];
    if (selectedPriority !== 'all' && t.priority !== selectedPriority) {
      continue;
    }
    if (q) {
      const titleHit = (t.title || '').toLowerCase().includes(q);
      const ownerHit = (t.assignee || '').toLowerCase().includes(q);
      if (!titleHit && !ownerHit) continue;
    }
    filtered.push(t);
  }

  if (sortMode) {
    filtered.sort((a, b) => {
      const scoreA = a.priority === 'high' ? 3 : a.priority === 'medium' ? 2 : 1;
      const scoreB = b.priority === 'high' ? 3 : b.priority === 'medium' ? 2 : 1;
      return scoreB - scoreA;
    });
  }

  const backlogList = filtered.filter((t) => t.status === 'backlog');
  const progressList = filtered.filter((t) => t.status === 'in_progress');
  const reviewList = filtered.filter((t) => t.status === 'review');
  const doneList = filtered.filter((t) => t.status === 'done');

  const moveItem = (id, nextCol) => {
    const updated = [];
    for (let i = 0; i < items.length; i += 1) {
      if (items[i].id === id) {
        updated.push({ ...items[i], status: nextCol });
      } else {
        updated.push(items[i]);
      }
    }
    setItems(updated);
  };

  const removeItem = (id) => {
    setItems(items.filter((t) => t.id !== id));
  };

  return (
    <div style={{ padding: '16px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter tasks by title or assignee..."
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', minWidth: '240px', fontSize: '14px' }}
          />
          <div style={{ display: 'flex', gap: '6px' }}>
            <button type="button" onClick={() => setSelectedPriority('all')} style={{ padding: '6px 12px', borderRadius: '6px', border: selectedPriority === 'all' ? '1px solid #1d4ed8' : '1px solid #d1d5db', backgroundColor: selectedPriority === 'all' ? '#dbeafe' : '#ffffff', color: selectedPriority === 'all' ? '#1e40af' : '#374151', fontSize: '13px', fontWeight: selectedPriority === 'all' ? 600 : 400, cursor: 'pointer' }}>All</button>
            <button type="button" onClick={() => setSelectedPriority('high')} style={{ padding: '6px 12px', borderRadius: '6px', border: selectedPriority === 'high' ? '1px solid #1d4ed8' : '1px solid #d1d5db', backgroundColor: selectedPriority === 'high' ? '#dbeafe' : '#ffffff', color: selectedPriority === 'high' ? '#1e40af' : '#374151', fontSize: '13px', fontWeight: selectedPriority === 'high' ? 600 : 400, cursor: 'pointer' }}>High</button>
            <button type="button" onClick={() => setSelectedPriority('medium')} style={{ padding: '6px 12px', borderRadius: '6px', border: selectedPriority === 'medium' ? '1px solid #1d4ed8' : '1px solid #d1d5db', backgroundColor: selectedPriority === 'medium' ? '#dbeafe' : '#ffffff', color: selectedPriority === 'medium' ? '#1e40af' : '#374151', fontSize: '13px', fontWeight: selectedPriority === 'medium' ? 600 : 400, cursor: 'pointer' }}>Medium</button>
            <button type="button" onClick={() => setSelectedPriority('low')} style={{ padding: '6px 12px', borderRadius: '6px', border: selectedPriority === 'low' ? '1px solid #1d4ed8' : '1px solid #d1d5db', backgroundColor: selectedPriority === 'low' ? '#dbeafe' : '#ffffff', color: selectedPriority === 'low' ? '#1e40af' : '#374151', fontSize: '13px', fontWeight: selectedPriority === 'low' ? 600 : 400, cursor: 'pointer' }}>Low</button>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '13px', color: '#4b5563' }}>{filtered.length} tasks shown</span>
          <button type="button" onClick={() => setSortMode(!sortMode)} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #d1d5db', backgroundColor: sortMode ? '#f3f4f6' : '#ffffff', fontSize: '13px', cursor: 'pointer' }}>
            {sortMode ? 'Sorted: Priority' : 'Sorted: Default'}
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!draftTitle.trim()) return;
          setItems([
            {
              id: `task-${Date.now()}`,
              title: draftTitle.trim(),
              assignee: draftOwner.trim() ? draftOwner.trim() : 'Unassigned',
              priority: draftPriority,
              status: draftCol,
            },
            ...items,
          ]);
          setDraftTitle('');
          setDraftOwner('');
        }}
        style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '12px', marginBottom: '18px', backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '8px' }}
      >
        <input type="text" value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} placeholder="New task title" style={{ flex: '2 1 200px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }} />
        <input type="text" value={draftOwner} onChange={(e) => setDraftOwner(e.target.value)} placeholder="Assignee" style={{ flex: '1 1 130px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }} />
        <select value={draftPriority} onChange={(e) => setDraftPriority(e.target.value)} style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select value={draftCol} onChange={(e) => setDraftCol(e.target.value)} style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}>
          <option value="backlog">Backlog</option>
          <option value="in_progress">In Progress</option>
          <option value="review">In Review</option>
          <option value="done">Completed</option>
        </select>
        <button type="submit" style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', backgroundColor: '#2563eb', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}>Add Task</button>
      </form>

      <div style={{ display: 'flex', gap: '14px', overflowX: 'auto', alignItems: 'flex-start' }}>
        <section style={{ flex: '1 1 240px', backgroundColor: '#f3f4f6', borderRadius: '10px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', minHeight: '280px' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #6b7280', paddingBottom: '8px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#111827' }}>Backlog</h3>
            <span style={{ fontSize: '12px', fontWeight: 600, backgroundColor: '#e5e7eb', color: '#374151', padding: '2px 8px', borderRadius: '9999px' }}>{backlogList.length}</span>
          </header>
          {backlogList.length === 0 ? <p style={{ margin: '12px 0', fontSize: '13px', color: '#6b7280', textAlign: 'center' }}>No tasks in column</p> : backlogList.map((task) => (
            <article key={task.id} style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#111827' }}>{task.title}</h4>
                <span style={{ backgroundColor: task.priority === 'high' ? '#fee2e2' : task.priority === 'low' ? '#e0f2fe' : '#fef3c7', color: task.priority === 'high' ? '#991b1b' : task.priority === 'low' ? '#075985' : '#92400e', fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px' }}>
                  {task.priority === 'high' ? 'High' : task.priority === 'low' ? 'Low' : 'Medium'}
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Owner: {task.assignee}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid #f3f4f6' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="button" disabled style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', opacity: 0.4, cursor: 'not-allowed' }}>Prev</button>
                  <button type="button" onClick={() => moveItem(task.id, 'in_progress')} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', cursor: 'pointer' }}>Next</button>
                </div>
                <button type="button" onClick={() => removeItem(task.id)} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: 'none', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>Remove</button>
              </div>
            </article>
          ))}
        </section>

        <section style={{ flex: '1 1 240px', backgroundColor: '#f3f4f6', borderRadius: '10px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', minHeight: '280px' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #2563eb', paddingBottom: '8px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#111827' }}>In Progress</h3>
            <span style={{ fontSize: '12px', fontWeight: 600, backgroundColor: '#e5e7eb', color: '#374151', padding: '2px 8px', borderRadius: '9999px' }}>{progressList.length}</span>
          </header>
          {progressList.length === 0 ? <p style={{ margin: '12px 0', fontSize: '13px', color: '#6b7280', textAlign: 'center' }}>No tasks in column</p> : progressList.map((task) => (
            <article key={task.id} style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#111827' }}>{task.title}</h4>
                <span style={{ backgroundColor: task.priority === 'high' ? '#fee2e2' : task.priority === 'low' ? '#e0f2fe' : '#fef3c7', color: task.priority === 'high' ? '#991b1b' : task.priority === 'low' ? '#075985' : '#92400e', fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px' }}>
                  {task.priority === 'high' ? 'High' : task.priority === 'low' ? 'Low' : 'Medium'}
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Owner: {task.assignee}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid #f3f4f6' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="button" onClick={() => moveItem(task.id, 'backlog')} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', cursor: 'pointer' }}>Prev</button>
                  <button type="button" onClick={() => moveItem(task.id, 'review')} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', cursor: 'pointer' }}>Next</button>
                </div>
                <button type="button" onClick={() => removeItem(task.id)} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: 'none', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>Remove</button>
              </div>
            </article>
          ))}
        </section>

        <section style={{ flex: '1 1 240px', backgroundColor: '#f3f4f6', borderRadius: '10px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', minHeight: '280px' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #d97706', paddingBottom: '8px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#111827' }}>In Review</h3>
            <span style={{ fontSize: '12px', fontWeight: 600, backgroundColor: '#e5e7eb', color: '#374151', padding: '2px 8px', borderRadius: '9999px' }}>{reviewList.length}</span>
          </header>
          {reviewList.length === 0 ? <p style={{ margin: '12px 0', fontSize: '13px', color: '#6b7280', textAlign: 'center' }}>No tasks in column</p> : reviewList.map((task) => (
            <article key={task.id} style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#111827' }}>{task.title}</h4>
                <span style={{ backgroundColor: task.priority === 'high' ? '#fee2e2' : task.priority === 'low' ? '#e0f2fe' : '#fef3c7', color: task.priority === 'high' ? '#991b1b' : task.priority === 'low' ? '#075985' : '#92400e', fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px' }}>
                  {task.priority === 'high' ? 'High' : task.priority === 'low' ? 'Low' : 'Medium'}
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Owner: {task.assignee}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid #f3f4f6' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="button" onClick={() => moveItem(task.id, 'in_progress')} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', cursor: 'pointer' }}>Prev</button>
                  <button type="button" onClick={() => moveItem(task.id, 'done')} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', cursor: 'pointer' }}>Next</button>
                </div>
                <button type="button" onClick={() => removeItem(task.id)} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: 'none', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>Remove</button>
              </div>
            </article>
          ))}
        </section>

        <section style={{ flex: '1 1 240px', backgroundColor: '#f3f4f6', borderRadius: '10px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', minHeight: '280px' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #059669', paddingBottom: '8px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#111827' }}>Completed</h3>
            <span style={{ fontSize: '12px', fontWeight: 600, backgroundColor: '#e5e7eb', color: '#374151', padding: '2px 8px', borderRadius: '9999px' }}>{doneList.length}</span>
          </header>
          {doneList.length === 0 ? <p style={{ margin: '12px 0', fontSize: '13px', color: '#6b7280', textAlign: 'center' }}>No tasks in column</p> : doneList.map((task) => (
            <article key={task.id} style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#111827' }}>{task.title}</h4>
                <span style={{ backgroundColor: task.priority === 'high' ? '#fee2e2' : task.priority === 'low' ? '#e0f2fe' : '#fef3c7', color: task.priority === 'high' ? '#991b1b' : task.priority === 'low' ? '#075985' : '#92400e', fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px' }}>
                  {task.priority === 'high' ? 'High' : task.priority === 'low' ? 'Low' : 'Medium'}
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Owner: {task.assignee}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid #f3f4f6' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="button" onClick={() => moveItem(task.id, 'review')} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', cursor: 'pointer' }}>Prev</button>
                  <button type="button" disabled style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #d1d5db', backgroundColor: '#ffffff', opacity: 0.4, cursor: 'not-allowed' }}>Next</button>
                </div>
                <button type="button" onClick={() => removeItem(task.id)} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '4px', border: 'none', backgroundColor: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}>Remove</button>
              </div>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
