import React, { useCallback, useMemo, useState } from 'react';

export type AuditSeverity = 'info' | 'warning' | 'critical';

export type AuditActionType = 'create' | 'update' | 'delete' | 'login' | 'permission';

export interface AuditActor {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: AuditActor;
  action: AuditActionType;
  severity: AuditSeverity;
  targetType: string;
  targetId: string;
  ipAddress: string;
  beforeState: Record<string, unknown> | null;
  afterState: Record<string, unknown> | null;
}

export interface AuditLogTimelineProps {
  entries: AuditEntry[];
  pageSize?: number;
  onExportFiltered?: (entries: AuditEntry[]) => void;
}

export interface DiffFieldItem {
  key: string;
  kind: 'added' | 'removed' | 'changed' | 'unchanged';
  beforeValue: string;
  afterValue: string;
}

function serializeValue(val: unknown): string {
  if (val === undefined) return 'undefined';
  if (val === null) return 'null';
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

function computeJsonDiff(
  before: Record<string, unknown> | null,
  after: Record<string, unknown> | null
): DiffFieldItem[] {
  const beforeObj = before ?? {};
  const afterObj = after ?? {};
  const allKeys = Array.from(
    new Set([...Object.keys(beforeObj), ...Object.keys(afterObj)])
  ).sort();

  return allKeys.map((key) => {
    const hasBefore = Object.prototype.hasOwnProperty.call(beforeObj, key);
    const hasAfter = Object.prototype.hasOwnProperty.call(afterObj, key);
    const beforeStr = hasBefore ? serializeValue(beforeObj[key]) : '';
    const afterStr = hasAfter ? serializeValue(afterObj[key]) : '';

    if (!hasBefore && hasAfter) {
      return { key, kind: 'added', beforeValue: '-', afterValue: afterStr };
    }
    if (hasBefore && !hasAfter) {
      return { key, kind: 'removed', beforeValue: beforeStr, afterValue: '-' };
    }
    if (beforeStr !== afterStr) {
      return { key, kind: 'changed', beforeValue: beforeStr, afterValue: afterStr };
    }
    return { key, kind: 'unchanged', beforeValue: beforeStr, afterValue: afterStr };
  });
}

function formatTimestamp(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toISOString().replace('T', ' ').slice(0, 19);
}

interface DiffInspectorProps {
  beforeState: Record<string, unknown> | null;
  afterState: Record<string, unknown> | null;
  onlyChanged: boolean;
  onToggleOnlyChanged: () => void;
}

const JsonDiffInspector: React.FC<DiffInspectorProps> = ({
  beforeState,
  afterState,
  onlyChanged,
  onToggleOnlyChanged,
}) => {
  const diffItems = useMemo(
    () => computeJsonDiff(beforeState, afterState),
    [beforeState, afterState]
  );

  const visibleItems = useMemo(
    () => (onlyChanged ? diffItems.filter((item) => item.kind !== 'unchanged') : diffItems),
    [diffItems, onlyChanged]
  );

  if (!beforeState && !afterState) {
    return <div className="diff-empty">No state payload recorded for this event.</div>;
  }

  return (
    <div className="json-diff-inspector">
      <div className="diff-toolbar">
        <span>State Comparison ({visibleItems.length} fields)</span>
        <label>
          <input type="checkbox" checked={onlyChanged} onChange={onToggleOnlyChanged} />
          Show changed fields only
        </label>
      </div>
      <table className="diff-table">
        <thead>
          <tr>
            <th>Field</th>
            <th>Status</th>
            <th>Before</th>
            <th>After</th>
          </tr>
        </thead>
        <tbody>
          {visibleItems.map((item) => (
            <tr key={item.key} className={`diff-row diff-${item.kind}`}>
              <td className="diff-key">{item.key}</td>
              <td className="diff-kind">{item.kind}</td>
              <td className="diff-before">
                <code>{item.beforeValue}</code>
              </td>
              <td className="diff-after">
                <code>{item.afterValue}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

interface TimelineItemProps {
  entry: AuditEntry;
  expanded: boolean;
  onlyChanged: boolean;
  onToggleExpand: (id: string) => void;
  onToggleOnlyChanged: () => void;
}

const AuditTimelineItem: React.FC<TimelineItemProps> = ({
  entry,
  expanded,
  onlyChanged,
  onToggleExpand,
  onToggleOnlyChanged,
}) => (
  <article className={`audit-card severity-${entry.severity}`}>
    <div className="audit-card-head">
      <div className="audit-summary">
        <span className="audit-time">{formatTimestamp(entry.timestamp)}</span>
        <span className="audit-severity-pill">{entry.severity.toUpperCase()}</span>
        <span className="audit-action-pill">{entry.action}</span>
        <strong className="audit-actor">{entry.actor.name}</strong>
        <span className="audit-email">({entry.actor.email})</span>
      </div>
      <button
        type="button"
        onClick={() => onToggleExpand(entry.id)}
        aria-expanded={expanded}
      >
        {expanded ? 'Hide Diff' : 'Inspect Diff'}
      </button>
    </div>
    <div className="audit-target-line">
      <span>
        Target: {entry.targetType} #{entry.targetId}
      </span>
      <span>Role: {entry.actor.role}</span>
      <span>IP: {entry.ipAddress}</span>
    </div>
    {expanded && (
      <div className="audit-card-detail">
        <JsonDiffInspector
          beforeState={entry.beforeState}
          afterState={entry.afterState}
          onlyChanged={onlyChanged}
          onToggleOnlyChanged={onToggleOnlyChanged}
        />
      </div>
    )}
  </article>
);

export const AuditLogTimeline: React.FC<AuditLogTimelineProps> = ({
  entries,
  pageSize = 15,
  onExportFiltered,
}) => {
  const [actorQuery, setActorQuery] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<AuditSeverity | 'all'>('all');
  const [actionFilter, setActionFilter] = useState<AuditActionType | 'all'>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [onlyChanged, setOnlyChanged] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);

  const filteredEntries = useMemo(() => {
    const query = actorQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (severityFilter !== 'all' && entry.severity !== severityFilter) return false;
      if (actionFilter !== 'all' && entry.action !== actionFilter) return false;
      if (!query) return true;
      return (
        entry.actor.name.toLowerCase().includes(query) ||
        entry.actor.email.toLowerCase().includes(query) ||
        entry.targetId.toLowerCase().includes(query)
      );
    });
  }, [entries, actorQuery, severityFilter, actionFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedEntries = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredEntries.slice(start, start + pageSize);
  }, [filteredEntries, safePage, pageSize]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setActorQuery('');
    setSeverityFilter('all');
    setActionFilter('all');
    setPage(1);
  }, []);

  return (
    <section className="audit-timeline-root">
      <header className="audit-filters">
        <input
          type="search"
          placeholder="Search actor name, email, or target ID..."
          value={actorQuery}
          onChange={(e) => {
            setActorQuery(e.target.value);
            setPage(1);
          }}
        />
        <select
          aria-label="Filter by severity"
          value={severityFilter}
          onChange={(e) => {
            setSeverityFilter(e.target.value as AuditSeverity | 'all');
            setPage(1);
          }}
        >
          <option value="all">All Severities</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
        </select>
        <select
          aria-label="Filter by action"
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value as AuditActionType | 'all');
            setPage(1);
          }}
        >
          <option value="all">All Actions</option>
          <option value="create">Create</option>
          <option value="update">Update</option>
          <option value="delete">Delete</option>
          <option value="login">Login</option>
          <option value="permission">Permission</option>
        </select>
        <button type="button" onClick={handleResetFilters}>
          Reset
        </button>
        {onExportFiltered && (
          <button type="button" onClick={() => onExportFiltered(filteredEntries)}>
            Export ({filteredEntries.length})
          </button>
        )}
      </header>

      <div className="audit-list">
        {paginatedEntries.length === 0 ? (
          <div className="audit-empty">No matching audit events found.</div>
        ) : (
          paginatedEntries.map((entry) => (
            <AuditTimelineItem
              key={entry.id}
              entry={entry}
              expanded={Boolean(expandedIds[entry.id])}
              onlyChanged={onlyChanged}
              onToggleExpand={toggleExpand}
              onToggleOnlyChanged={() => setOnlyChanged((prev) => !prev)}
            />
          ))
        )}
      </div>

      <footer className="audit-pagination">
        <span>
          Page {safePage} of {totalPages} ({filteredEntries.length} events)
        </span>
        <div className="pagination-buttons">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </footer>
    </section>
  );
};
