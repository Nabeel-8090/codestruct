import type { AnalyzeResponse } from "../types/api";
import { IssuesPanel } from "./IssuesPanel";

interface ResultsDashboardProps {
  result: AnalyzeResponse;
  onReset: () => void;
}

export function ResultsDashboard({ result, onReset }: ResultsDashboardProps) {
  const isStructured = result.prediction === 1;
  const structuredPct = Math.round(result.probabilities.structured * 1000) / 10;
  const unstructuredPct = Math.round(result.probabilities.unstructured * 1000) / 10;
  const dominantPct = isStructured ? structuredPct : unstructuredPct;

  return (
    <div className="inspector-stack">
      <section className="verdict-card" aria-label="Prediction verdict">
        <div className="verdict-top">
          <div className="verdict-file">
            <span className="verdict-ext">{result.extension}</span>
            <span className="verdict-filename" title={result.filename}>
              {result.filename}
            </span>
          </div>
          <button type="button" className="verdict-reset" onClick={onReset}>
            Reset
          </button>
        </div>

        <div className="verdict-hero">
          <div className={`verdict-label ${isStructured ? "structured" : "unstructured"}`}>
            {result.classification}
          </div>
          <div className="verdict-score">
            <span className="verdict-pct">{dominantPct.toFixed(1)}%</span>
            <span className="verdict-sub">Class {result.prediction} · {result.model_display_name}</span>
          </div>
        </div>

        <p className="verdict-summary">{result.summary}</p>

        <div className="verdict-bars">
          <div className="prob-row">
            <div className="prob-header">
              <span>Structured (1)</span>
              <span className="prob-num structured">{structuredPct.toFixed(1)}%</span>
            </div>
            <div
              className="prob-track"
              role="progressbar"
              aria-valuenow={structuredPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="prob-fill-structured" style={{ width: `${structuredPct}%` }} />
            </div>
          </div>

          <div className="prob-row">
            <div className="prob-header">
              <span>Unstructured (0)</span>
              <span className="prob-num unstructured">{unstructuredPct.toFixed(1)}%</span>
            </div>
            <div
              className="prob-track"
              role="progressbar"
              aria-valuenow={unstructuredPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="prob-fill-unstructured" style={{ width: `${unstructuredPct}%` }} />
            </div>
          </div>
        </div>

        <p className="disclaimer-note">{result.probability_note}</p>
      </section>

      <IssuesPanel issues={result.issues} />
    </div>
  );
}
