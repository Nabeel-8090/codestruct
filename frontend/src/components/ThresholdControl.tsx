interface ThresholdControlProps {
  value: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  compact?: boolean;
}

const PRESETS = [
  { label: "Strict", value: 0.5 },
  { label: "Balanced", value: 0.6 },
  { label: "Relaxed", value: 0.75 },
];

export function ThresholdControl({
  value,
  onChange,
  disabled = false,
  compact = false,
}: ThresholdControlProps) {
  const pct = Math.round(value * 100);

  return (
    <div className={`threshold-box ${compact ? "compact" : ""}`}>
      <div className="threshold-head">
        <label htmlFor={compact ? "threshold-range-compact" : "threshold-range-main"} className="threshold-label">
          Flag Sensitivity Threshold
        </label>
        <div className="threshold-head-right">
          <div className="threshold-presets" role="group" aria-label="Threshold presets">
            {PRESETS.map((preset) => {
              const active = Math.abs(value - preset.value) < 0.005;
              return (
                <button
                  key={preset.label}
                  type="button"
                  disabled={disabled}
                  className={`threshold-preset-btn ${active ? "active" : ""}`}
                  onClick={() => onChange(preset.value)}
                >
                  {preset.label} ({Math.round(preset.value * 100)}%)
                </button>
              );
            })}
          </div>
          <span className="threshold-value-pill" aria-live="polite">
            {pct}%
          </span>
        </div>
      </div>

      <input
        id={compact ? "threshold-range-compact" : "threshold-range-main"}
        type="range"
        className="threshold-slider"
        min={30}
        max={90}
        step={5}
        value={pct}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
      />

      {!compact && (
        <p className="threshold-hint">
          Flags code when Unstructured probability is <strong>&ge; {pct}%</strong>. Raise it to reduce
          false flags while vibe coding; lower it for stricter checks. Updates the copy-paste hook code live.
        </p>
      )}
    </div>
  );
}
