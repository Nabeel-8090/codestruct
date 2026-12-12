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

  return (
    <div className="verdict-card inspector-idle">
      <span className="inspector-kicker">
        {activePage === "compare" ? "PARALLEL BENCHMARK" : "MODEL PROFILE"}
      </span>
      <h2 className="inspector-title">Ready to evaluate.</h2>
      <p className="inspector-copy">
        {activePage === "compare"
          ? "Your input stays synced across pages. Click Compare All to run Random Forest, Decision Tree, and Logistic Regression on the same 15 features."
          : `Submit code on the left to classify it with ${meta.navLabel}. Switching pages keeps your current code intact.`}
      </p>

      {hasMatrix && (
        <div className="cm-block" aria-label="Validation confusion matrix">
          <div className="cm-title">Validation Confusion Matrix (n = 30)</div>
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
            <strong>AST &amp; Lizard Extraction</strong>
            <span>Tree-sitter grammar + 15 complexity, length, nesting, LCOM4, and duplication metrics.</span>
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
            <strong>Prediction &amp; Indicators</strong>
            <span>Model-estimated probabilities paired with transparent metric threshold checks.</span>
          </div>
        </li>
      </ol>
    </div>
  );
}
