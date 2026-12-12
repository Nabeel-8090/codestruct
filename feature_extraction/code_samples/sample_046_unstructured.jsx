import React, { useState } from 'react';

export function DashboardStatusPanel(props) {
  const [diagOpen, setDiagOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  return (
    <div
      className={props.mode === 'error' ? 'panel panel-err' : 'panel panel-empty'}
      style={{ padding: 24, border: props.mode === 'error' ? '1px solid #d93025' : '1px solid #dadce0', borderRadius: 8 }}
    >
      <h3 style={{ margin: '0 0 8px 0', color: props.mode === 'error' ? '#b3261e' : '#202124' }}>
        {props.title ? props.title : props.mode === 'error' ? 'Unable to load dashboard' : 'No metrics available'}
      </h3>
      <p style={{ margin: '0 0 16px 0', color: '#5f6368' }}>
        {props.description
          ? props.description
          : props.mode === 'error'
          ? 'A network or server issue interrupted the query.'
          : 'Adjust your active filters or check back after data syncs.'}
      </p>
      <div style={{ display: 'flex', gap: 8 }}>
        {props.mode === 'error' ? (
          props.onRetry ? (
            <button type="button" onClick={() => props.onRetry()} disabled={Boolean(props.retrying)}>
              {props.retrying ? 'Retrying...' : 'Retry Query'}
            </button>
          ) : null
        ) : props.onResetFilters ? (
          <button type="button" onClick={() => props.onResetFilters()}>
            Reset Filters
          </button>
        ) : null}
        {props.mode === 'error' && props.errorInfo ? (
          <button type="button" onClick={() => setDiagOpen(!diagOpen)}>
            {diagOpen ? 'Hide Diagnostics' : 'Show Diagnostics'}
          </button>
        ) : null}
      </div>
      {props.mode === 'error' && diagOpen && props.errorInfo ? (
        <div style={{ marginTop: 16, padding: 12, background: '#f8f9fa', fontSize: 12 }}>
          <div><strong>Code:</strong> {props.errorInfo.code ? props.errorInfo.code : 'UNKNOWN'}</div>
          <div><strong>Endpoint:</strong> {props.endpoint ? props.endpoint : '/api/v1/metrics'}</div>
          <div><strong>Request ID:</strong> {props.requestId ? props.requestId : 'N/A'}</div>
          <div><strong>Timestamp:</strong> {props.errorInfo.timestamp ? props.errorInfo.timestamp : 'Unavailable'}</div>
          <button
            type="button"
            style={{ marginTop: 8 }}
            onClick={() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? 'Copied' : 'Copy Info'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
