import type { AnalyzeResponse } from "../types/api";
import { CopyCodeBlock } from "./CopyCodeBlock";
import { IssuesPanel } from "./IssuesPanel";
import { MetricsGrid } from "./MetricsGrid";

interface CompareResultsProps {
  results: AnalyzeResponse[];
  onReset: () => void;
}

export function CompareResults({ results, onReset }: CompareResultsProps) {
  if (results.length === 0) return null;

  const first = results[0];
  const structuredVotes = results.filter((r) => r.prediction === 1).length;
  const unstructuredVotes = results.length - structuredVotes;
  const isUnanimous = structuredVotes === results.length || unstructuredVotes === results.length;
  const majorityLabel = structuredVotes >= unstructuredVotes ? "Structured" : "Unstructured";
  const flaggedResult = results.find((r) => r.flagged ?? r.prediction === 0) ?? null;

  return (
    <div className="compare-section">
      <section className="compare-consensus" aria-label="Model consensus">
        <div className="consensus-left">
          <div className="verdict-file">
            <span className="verdict-ext">
              {first.language ? `${first.language} · ${first.extension}` : first.extension}
            </span>
            <span className="verdict-filename" title={first.filename}>
              {first.filename}
            </span>
          </div>
          <h2 className="consensus-title">
            {isUnanimous
              ? `3 / 3 Models Agree — ${majorityLabel}`
              : `Split Verdict — ${structuredVotes} Structured · ${unstructuredVotes} Unstructured`}
          </h2>
          <p className="consensus-sub">{first.probability_note}</p>
        </div>

        <button type="button" className="verdict-reset" onClick={onReset}>
          Reset
        </button>
      </section>

      <div className="compare-grid">
        {results.map((item) => {
          const isStructured = item.prediction === 1;
          const isFlagged = item.flagged ?? !isStructured;
          const structuredPct = Math.round(item.probabilities.structured * 1000) / 10;
          const unstructuredPct = Math.round(item.probabilities.unstructured * 1000) / 10;
          const dominantPct = isStructured ? structuredPct : unstructuredPct;

          return (
            <article key={item.model} className="verdict-card compare-card">
              <div className="compare-card-head">
                <span className="compare-model-name">{item.model_display_name}</span>
                {isFlagged ? (
                  <span className="flag-pill">Flag (&ge; {Math.round((item.flag_threshold ?? 0.6) * 100)}%)</span>
                ) : (
                  <span className="clean-pill">No Flag (&lt; {Math.round((item.flag_threshold ?? 0.6) * 100)}%)</span>
                )}
              </div>

              <div className="verdict-hero">
                <div className={`verdict-label ${isStructured ? "structured" : "unstructured"}`}>
                  {item.classification}
                </div>
                <div className="verdict-score">
                  <span className="verdict-pct">{dominantPct.toFixed(1)}%</span>
                </div>
              </div>

              <div className="verdict-bars" style={{ marginTop: "16px" }}>
                <div className="prob-row">
                  <div className="prob-header">
                    <span>Structured (1)</span>
                    <span className="prob-num structured">{structuredPct.toFixed(1)}%</span>
                  </div>
                  <div className="prob-track">
                    <div className="prob-fill-structured" style={{ width: `${structuredPct}%` }} />
                  </div>
                </div>

                <div className="prob-row">
                  <div className="prob-header">
                    <span>Unstructured (0)</span>
                    <span className="prob-num unstructured">{unstructuredPct.toFixed(1)}%</span>
                  </div>
                  <div className="prob-track">
                    <div
                      className="prob-fill-unstructured"
                      style={{ width: `${unstructuredPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {flaggedResult && <IssuesPanel issues={flaggedResult.issues} />}

      {flaggedResult?.restructure_prompt && (
        <section className="agent-refactor-card" aria-label="Prompt for your coding agent">
          <CopyCodeBlock
            title="Prompt for Your Coding Agent"
            badge={`Flagged by ${flaggedResult.model_display_name}`}
            copyLabel="Copy Prompt"
            code={flaggedResult.restructure_prompt}
            maxHeight={220}
          />
        </section>
      )}

      <MetricsGrid features={first.features} />
    </div>
  );
}
