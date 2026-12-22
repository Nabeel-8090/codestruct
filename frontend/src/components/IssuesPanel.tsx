import type { IssueItem } from "../types/api";

interface IssuesPanelProps {
  issues: IssueItem[];
}

export function IssuesPanel({ issues }: IssuesPanelProps) {
  // Silent-when-accurate: render nothing when zero flags are raised.
  if (issues.length === 0) {
    return null;
  }

  return (
    <section className="issues-panel" aria-label="Flagged SDA and SOLID issues">
      <div className="issues-head">
        <h3 className="issues-heading">SDA / SOLID Flags</h3>
        <span className="issues-count">{issues.length} flagged</span>
      </div>

      <div className="issues-feed">
        {issues.map((issue) => (
          <article
            key={issue.id}
            className={`issue-row ${issue.severity === "high" ? "high" : ""}`}
          >
            <div className="issue-row-top">
              <h4 className="issue-title">{issue.title}</h4>
              <div className="issue-badges">
                {issue.category && (
                  <span className="issue-category-pill">{issue.category}</span>
                )}
                <span className="issue-severity">{issue.severity}</span>
              </div>
            </div>
            <p className="issue-desc">{issue.description}</p>
            {issue.recommendation && (
              <p className="issue-recommendation">
                <strong>Refactor:</strong> {issue.recommendation}
              </p>
            )}
            <div className="issue-meta">
              {issue.metric}: <strong>{issue.value}</strong> (threshold &ge; {issue.threshold})
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
