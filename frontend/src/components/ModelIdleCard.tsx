import type { ModelInfo } from "../types/api";
import { PAGE_META, type PageId } from "../types/routes";

interface ModelIdleCardProps {
  activePage: PageId;
  modelInfo: ModelInfo | null;
}

export function ModelIdleCard({ activePage, modelInfo }: ModelIdleCardProps) {
  const meta = PAGE_META[activePage];
  const cm = modelInfo?.validation_metrics?.confusion_matrix;
  const hasMatrix = Array.isArray(cm) && cm.length === 2 && cm[0].length === 2 && cm[1].length === 2;
  const cmTotal = hasMatrix ? cm[0][0] + cm[0][1] + cm[1][0] + cm[1][1] : 0;

  return (
    <div className="verdict-card inspector-idle">
      <span className="inspector-kicker">
        {activePage === "compare" ? "PARALLEL BENCHMARK" : "MODEL PROFILE"}
      </span>
      <h2 className="inspector-title">Ready to evaluate.</h2>
      <p className="inspector-copy">
        {activePage === "compare"
          ? "Your input stays synced across pages. Click Compare All to run Random Forest, Decision Tree, and Logistic Regression on the same 30 SDA & SOLID features."
          : `Submit code on the left to classify it with ${meta.navLabel}. Clean files stay unflagged; problematic code returns targeted SOLID/SDA guidance.`}
      </p>

      {hasMatrix && (
        <div className="cm-block" aria-label="Validation confusion matrix">
          <div className="cm-title">Validation Confusion Matrix (n = {cmTotal})</div>
          <div className="cm-grid">
            <div className="cm-cell good">
              <span className="cm-val">{cm[0][0]}</span>
              <span className="cm-lbl">True Unstructured</span>
            </div>
            <div className="cm-cell">
              <span className="cm-val">{cm[0][1]}</span>
              <span className="cm-lbl">False Structured</span>
            </div>
            <div className="cm-cell">
              <span className="cm-val">{cm[1][0]}</span>
              <span className="cm-lbl">False Unstructured</span>
            </div>
            <div className="cm-cell good">
              <span className="cm-val">{cm[1][1]}</span>
              <span className="cm-lbl">True Structured</span>
            </div>
          </div>
        </div>
      )}

      <ol className="pipeline-steps">
        <li>
          <span className="step-num">01</span>
          <div>
            <strong>SDA, SOLID &amp; AST Extraction</strong>
            <span>Tree-sitter grammar + 30 coupling, cohesion, SOLID, SoC, design-pattern, and complexity metrics.</span>
          </div>
        </li>
        <li>
          <span className="step-num">02</span>
          <div>
            <strong>Preprocessing</strong>
            <span>{meta.preprocessingNote}</span>
          </div>
        </li>
        <li>
          <span className="step-num">03</span>
          <div>
            <strong>Conditional Flagging</strong>
            <span>No flags when code is Structured; emits prioritized SOLID indicators and an agent refactor prompt when Unstructured.</span>
          </div>
        </li>
      </ol>
    </div>
  );
}
