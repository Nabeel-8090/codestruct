interface MetricsGridProps {
  features: Record<string, number>;
}

interface MetricSpec {
  key: string;
  label: string;
  format?: (v: number) => string;
}

const METRIC_GROUPS: Array<{ title: string; items: MetricSpec[] }> = [
  {
    title: "Size & Scope",
    items: [
      { key: "loc", label: "Lines of Code (NLOC)" },
      { key: "function_count", label: "Function Count" },
      { key: "class_count", label: "Class Count" },
    ],
  },
  {
    title: "Complexity & Nesting",
    items: [
      { key: "avg_cyclomatic_complexity", label: "Avg Complexity" },
      { key: "max_cyclomatic_complexity", label: "Max Complexity" },
      { key: "avg_nesting_depth", label: "Avg Nesting Depth" },
      { key: "max_nesting_depth", label: "Max Nesting Depth" },
    ],
  },
  {
    title: "Functions & Coupling",
    items: [
      { key: "avg_function_length", label: "Avg Function Length" },
      { key: "max_function_length", label: "Max Function Length" },
      { key: "avg_params_per_function", label: "Avg Params / Fn" },
      { key: "import_count", label: "Import Count" },
      { key: "external_dependency_count", label: "External Deps" },
    ],
  },
  {
    title: "Cohesion & Duplication",
    items: [
      { key: "avg_lcom", label: "Avg LCOM4" },
      { key: "max_lcom", label: "Max LCOM4" },
      {
        key: "duplicate_code_ratio",
        label: "Duplicate Ratio",
        format: (v) => `${(v * 100).toFixed(1)}%`,
      },
    ],
  },
];

function formatMetricValue(value: number, customFormat?: (v: number) => string): string {
  if (customFormat) return customFormat(value);
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export function MetricsGrid({ features }: MetricsGridProps) {
  return (
    <section className="ledger-card" aria-label="Extracted software metrics">
      <div className="ledger-header">
        <div>
          <h3 className="ledger-title">Extracted Metrics Ledger</h3>
          <p className="ledger-subtitle">
            All 15 AST, Lizard, cohesion, and duplication measurements fed to the model.
          </p>
        </div>
        <span className="ledger-badge">15 Features</span>
      </div>

      <div className="ledger-groups">
        {METRIC_GROUPS.map((group) => (
          <div key={group.title} className="ledger-group">
            <h4 className="ledger-group-title">{group.title}</h4>
            <dl className="ledger-rows">
              {group.items.map(({ key, label, format }) => (
                <div key={key} className="ledger-row">
                  <dt className="ledger-key">{label}</dt>
                  <dd className="ledger-val">
                    {formatMetricValue(features[key] ?? 0, format)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
