import React, { useMemo } from 'react';

export interface SprintMetrics {
  sprintName: string;
  totalPoints: number;
  completedPoints: number;
  inProgressPoints: number;
  daysRemaining: number;
}

export interface StoryPointPillProps {
  points: number;
  label?: string;
  tone?: 'neutral' | 'success' | 'active';
}

export interface SprintProgressBarProps {
  metrics: SprintMetrics;
  onSelectSegment?: (segment: 'completed' | 'in_progress' | 'remaining') => void;
}

const TONE_STYLES: Record<NonNullable<StoryPointPillProps['tone']>, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  active: 'bg-sky-50 text-sky-700 border-sky-200',
};

function toPercent(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((value / total) * 100)));
}

export const StoryPointPill: React.FC<StoryPointPillProps> = ({ points, label, tone = 'neutral' }) => (
  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE_STYLES[tone]}`}>
    <span>{points} pts</span>
    {label && <span className="opacity-75">· {label}</span>}
  </span>
);

export const SprintProgressBar: React.FC<SprintProgressBarProps> = ({ metrics, onSelectSegment }) => {
  const { sprintName, totalPoints, completedPoints, inProgressPoints, daysRemaining } = metrics;

  const breakdown = useMemo(() => {
    const remaining = Math.max(0, totalPoints - completedPoints - inProgressPoints);
    return {
      completedPct: toPercent(completedPoints, totalPoints),
      inProgressPct: toPercent(inProgressPoints, totalPoints),
      remainingPoints: remaining,
    };
  }, [totalPoints, completedPoints, inProgressPoints]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">{sprintName}</h3>
        <span className="text-xs text-slate-500">
          {daysRemaining === 0 ? 'Ends today' : `${daysRemaining}d left`}
        </span>
      </div>
      <div className="mb-3 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={breakdown.completedPct} aria-valuemin={0} aria-valuemax={100}>
        <button type="button" onClick={() => onSelectSegment?.('completed')} className="h-full bg-emerald-500 transition-all" style={{ width: `${breakdown.completedPct}%` }} title={`Done: ${completedPoints} pts`} />
        <button type="button" onClick={() => onSelectSegment?.('in_progress')} className="h-full bg-sky-500 transition-all" style={{ width: `${breakdown.inProgressPct}%` }} title={`In Progress: ${inProgressPoints} pts`} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <StoryPointPill points={completedPoints} label="Done" tone="success" />
        <StoryPointPill points={inProgressPoints} label="Active" tone="active" />
        <StoryPointPill points={breakdown.remainingPoints} label="Todo" tone="neutral" />
      </div>
    </div>
  );
};
