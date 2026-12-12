import type { ModelInfo } from "../types/api";

interface ModelSelectorProps {
  models: ModelInfo[];
  selectedModel: string;
  onSelect: (modelName: string) => void;
  disabled: boolean;
}

export function ModelSelector({
  models,
  selectedModel,
  onSelect,
  disabled,
}: ModelSelectorProps) {
  const fallbackOptions: ModelInfo[] = [
    {
      name: "random_forest",
      display_name: "Random Forest",
      role: "Ensemble candidate",
      is_primary: true,
      available: true,
      validation_metrics: {},
    },
    {
      name: "decision_tree",
      display_name: "Decision Tree",
      role: "Baseline tree model",
      is_primary: false,
      available: true,
      validation_metrics: {},
    },
    {
      name: "logistic_regression",
      display_name: "Logistic Regression",
      role: "Linear baseline model",
      is_primary: false,
      available: true,
      validation_metrics: {},
    },
  ];

  const items = models.length > 0 ? models : fallbackOptions;

  return (
    <div className="model-section">
      <span className="section-label" id="model-selector-label">
        Machine Learning Model
      </span>
      <div className="pill-group" role="radiogroup" aria-labelledby="model-selector-label">
        {items.map((item) => {
          const isSelected = selectedModel === item.name;
          const f1 = item.validation_metrics?.f1;
          return (
            <button
              key={item.name}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`pill-btn ${isSelected ? "active" : ""}`}
              disabled={disabled || !item.available}
              onClick={() => onSelect(item.name)}
              title={`${item.role}${item.is_primary ? " (Primary)" : ""}`}
            >
              {item.display_name}
              {typeof f1 === "number" && (
                <span className="model-metric-tag">F1 {(f1 * 100).toFixed(0)}%</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
