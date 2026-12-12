import React from 'react';

export const StoryPointPill = (props: any) => (
  <span
    className={
      'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ' +
      (props.tone === 'success'
        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
        : props.tone === 'active'
          ? 'border-sky-200 bg-sky-50 text-sky-700'
          : 'border-slate-200 bg-slate-100 text-slate-700')
    }
  >
    <span>{props.points || 0} pts</span>
    {props.label ? <span className="opacity-75">· {props.label}</span> : null}
  </span>
);

export const SprintProgressBar = (props: any) => {
  const m = props.metrics || {};
  const total = m.totalPoints || 1;
  const done = m.completedPoints || 0;
  const active = m.inProgressPoints || 0;
  const todo = total - done - active < 0 ? 0 : total - done - active;
  const donePct = Math.round((done / total) * 100);
  const activePct = Math.round((active / total) * 100);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">{m.sprintName || 'Sprint'}</h3>
        <span className="text-xs text-slate-500">
          {m.daysRemaining === 0 ? 'Ends today' : m.daysRemaining <= 2 && donePct < 60 ? `${m.daysRemaining}d left (At risk)` : `${m.daysRemaining}d left`}
        </span>
      </div>
      <div className="mb-3 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <button
          type="button"
          onClick={() => props.onSelectSegment && props.onSelectSegment('completed')}
          className="h-full bg-emerald-500"
          style={{ width: `${donePct > 100 ? 100 : donePct}%` }}
        />
        <button
          type="button"
          onClick={() => props.onSelectSegment && props.onSelectSegment('in_progress')}
          className="h-full bg-sky-500"
          style={{ width: `${activePct > 100 ? 100 : activePct}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          <span>{done} pts</span>
          <span className="opacity-75">· Done</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
          <span>{active} pts</span>
          <span className="opacity-75">· Active</span>
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          <span>{todo} pts</span>
          <span className="opacity-75">· Todo</span>
        </span>
      </div>
    </div>
  );
};
