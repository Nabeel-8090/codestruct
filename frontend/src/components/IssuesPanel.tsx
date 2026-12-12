import type { IssueItem } from "../types/api";

interface IssuesPanelProps {
  issues: IssueItem[];
}

export function IssuesPanel({ issues }: IssuesPanelProps) {
  return (
    <section className="issues-panel" aria-label="Potential structural issue indicators">
      <div className="issues-head">
        <h3 className="issues-heading">Structural Indicators</h3>
        <span className="issues-count">
          {issues.length === 0 ? "0 flagged" : `${issues.length} flagged`}
        </span>
      </div>

      {issues.length === 0 ? (
        <div className="empty-issues">
          No heuristic threshold warnings detected across complexity, length, nesting, cohesion, or
          duplication.
        </div>
      ) : (
        <div className="issues-feed">
          {issues.map((issue) => (
            <article
              key={issue.id}
              className={`issue-row ${issue.severity === "high" ? "high" : ""}`}
            >
              <div className="issue-row-top">
                <h4 className="issue-title">{issue.title}</h4>
                <span className="issue-severity">{issue.severity}</span>
              </div>
              <p className="issue-desc">{issue.description}</p>
              <div className="issue-meta">
                {issue.metric}: <strong>{issue.value}</strong> (threshold &ge; {issue.threshold})
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
