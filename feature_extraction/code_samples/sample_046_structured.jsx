import React, { useState } from 'react';

function buildDiagnosticLines(errorInfo, endpoint, requestId) {
  if (!errorInfo) return [];
  return [
    { label: 'Code', value: errorInfo.code || 'UNKNOWN' },
    { label: 'Endpoint', value: endpoint || '/api/v1/metrics' },
    { label: 'Request ID', value: requestId || 'N/A' },
    { label: 'Timestamp', value: errorInfo.timestamp || 'Unavailable' },
  ];
}

function DiagnosticsDetails({ lines, visible }) {
  if (!visible || lines.length === 0) return null;

  return (
    <dl className="diagnostics-list">
      {lines.map((entry) => (
        <div key={entry.label} className="diagnostics-row">
          <dt>{entry.label}</dt>
          <dd>{entry.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DashboardStatusPanel({
  mode = 'empty',
  title,
  description,
  errorInfo = null,
  endpoint = '',
  requestId = '',
  retrying = false,
  onRetry,
  onResetFilters,
}) {
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const isError = mode === 'error';
  const diagnosticLines = buildDiagnosticLines(errorInfo, endpoint, requestId);

  const heading = title || (isError ? 'Unable to load dashboard' : 'No metrics available');
  const subtitle =
    description ||
    (isError
      ? 'A network or server issue interrupted the query.'
      : 'Adjust your active filters or check back after data syncs.');

  return (
    <section className={`status-panel status-panel--${mode}`} role={isError ? 'alert' : 'status'}>
      <h3 className="status-panel__title">{heading}</h3>
      <p className="status-panel__description">{subtitle}</p>
      <div className="status-panel__actions">
        {isError && onRetry && (
          <button type="button" onClick={onRetry} disabled={retrying}>
            {retrying ? 'Retrying...' : 'Retry Query'}
          </button>
        )}
        {!isError && onResetFilters && (
          <button type="button" onClick={onResetFilters}>
            Reset Filters
          </button>
        )}
        {isError && diagnosticLines.length > 0 && (
          <button type="button" onClick={() => setShowDiagnostics((prev) => !prev)}>
            {showDiagnostics ? 'Hide Diagnostics' : 'Show Diagnostics'}
          </button>
        )}
      </div>
      <DiagnosticsDetails lines={diagnosticLines} visible={isError && showDiagnostics} />
    </section>
  );
}
