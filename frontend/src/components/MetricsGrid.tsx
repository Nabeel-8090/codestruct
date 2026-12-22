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
      { key: "export_count", label: "Export Count" },
    ],
  },
  {
    title: "Complexity & Nesting",
    items: [
      { key: "avg_cyclomatic_complexity", label: "Avg Complexity" },
      { key: "max_cyclomatic_complexity", label: "Max Complexity" },
      { key: "avg_function_length", label: "Avg Function Length" },
      { key: "max_function_length", label: "Max Function Length" },
      { key: "avg_nesting_depth", label: "Avg Nesting Depth" },
      { key: "max_nesting_depth", label: "Max Nesting Depth" },
      { key: "callback_nesting_depth", label: "Callback Nesting" },
    ],
  },
  {
    title: "Coupling & Dependencies",
    items: [
      { key: "avg_params_per_function", label: "Avg Params / Fn" },
      { key: "import_count", label: "Import Count" },
      { key: "external_dependency_count", label: "External Deps" },
      { key: "efferent_coupling", label: "Efferent Coupling" },
      { key: "law_of_demeter_violations", label: "LoD Violations" },
      { key: "global_mutable_state_count", label: "Global Mutable State" },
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
      { key: "state_and_effect_count", label: "State & Effects" },
    ],
  },
  {
    title: "SOLID Principles",
    items: [
      { key: "max_methods_per_class", label: "Max Methods / Class (SRP)" },
      { key: "ocp_switch_typecheck_count", label: "Switch / Typechecks (OCP)" },
      { key: "lsp_violation_count", label: "Subtype Issues (LSP)" },
      { key: "isp_max_interface_members", label: "Max Interface Size (ISP)" },
      { key: "dip_concrete_instantiation_count", label: "Concrete `new` (DIP)" },
    ],
  },
  {
    title: "Architecture & Patterns",
    items: [
      { key: "concern_layer_count", label: "Concern Layers (SoC)" },
      { key: "di_abstraction_ratio", label: "DI / Abstraction Ratio" },
      { key: "design_pattern_signal_count", label: "Design Pattern Signals" },
      { key: "antipattern_signal_count", label: "Anti-Pattern Signals" },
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
          <h3 className="ledger-title">Extracted Architecture Ledger</h3>
          <p className="ledger-subtitle">
            All 30 SOLID, SDA, design pattern, coupling, cohesion, and AST metrics fed to the model.
          </p>
        </div>
        <span className="ledger-badge">30 Features</span>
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
