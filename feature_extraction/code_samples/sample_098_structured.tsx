import React, { useCallback, useMemo, useState } from 'react';

export type TargetFieldType = 'string' | 'number' | 'email' | 'date';

export interface TargetSchemaField {
  key: string;
  label: string;
  required: boolean;
  type: TargetFieldType;
}

export interface CsvImportMapperProps {
  headers: string[];
  rows: string[][];
  schema: TargetSchemaField[];
  maxPreviewRows?: number;
  onConfirmImport: (mappedRows: Record<string, string>[]) => void;
}

function validateCellValue(value: string, field: TargetSchemaField): string | null {
  const trimmed = value.trim();
  if (field.required && trimmed.length === 0) return 'Required value missing';
  if (trimmed.length === 0) return null;
  if (field.type === 'number' && Number.isNaN(Number(trimmed))) return 'Expected numeric value';
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Invalid email address';
  if (field.type === 'date' && Number.isNaN(Date.parse(trimmed))) return 'Invalid date format';
  return null;
}

function buildInitialMapping(headers: string[], schema: TargetSchemaField[]): Record<string, number> {
  const initial: Record<string, number> = {};
  schema.forEach((field) => {
    initial[field.key] = headers.findIndex((h) => h.trim().toLowerCase() === field.key.toLowerCase());
  });
  return initial;
}

export const CsvImportMapper: React.FC<CsvImportMapperProps> = ({
  headers,
  rows,
  schema,
  maxPreviewRows = 10,
  onConfirmImport,
}) => {
  const [columnMap, setColumnMap] = useState<Record<string, number>>(() =>
    buildInitialMapping(headers, schema)
  );
  const [skipInvalidRows, setSkipInvalidRows] = useState(false);

  const handleMapChange = useCallback((fieldKey: string, columnIndex: number) => {
    setColumnMap((prev) => ({ ...prev, [fieldKey]: columnIndex }));
  }, []);

  const missingRequiredFields = useMemo(
    () => schema.filter((f) => f.required && (columnMap[f.key] ?? -1) < 0),
    [schema, columnMap]
  );

  const evaluatedRows = useMemo(
    () =>
      rows.map((row) => {
        const record: Record<string, string> = {};
        const errors: Record<string, string> = {};
        schema.forEach((field) => {
          const colIdx = columnMap[field.key] ?? -1;
          const cell = colIdx >= 0 ? (row[colIdx] ?? '') : '';
          record[field.key] = cell.trim();
          const reason = validateCellValue(cell, field);
          if (reason) errors[field.key] = reason;
        });
        return { record, errors, hasErrors: Object.keys(errors).length > 0 };
      }),
    [rows, schema, columnMap]
  );

  const invalidCount = useMemo(
    () => evaluatedRows.filter((item) => item.hasErrors).length,
    [evaluatedRows]
  );
  const previewRows = useMemo(
    () => evaluatedRows.slice(0, maxPreviewRows),
    [evaluatedRows, maxPreviewRows]
  );

  const canSubmit =
    missingRequiredFields.length === 0 && (skipInvalidRows || invalidCount === 0) && evaluatedRows.length > 0;

  const handleImport = () => {
    const output = skipInvalidRows
      ? evaluatedRows.filter((r) => !r.hasErrors).map((r) => r.record)
      : evaluatedRows.map((r) => r.record);
    onConfirmImport(output);
  };

  return (
    <section className="csv-mapper">
      <header className="csv-mapper-header">
        <h3>CSV Column Mapping</h3>
        <span className="row-stats">
          {rows.length} total rows, {invalidCount} with validation issues
        </span>
      </header>
      <div className="mapping-grid">
        {schema.map((field) => (
          <div key={field.key} className="mapping-row">
            <label htmlFor={`map-${field.key}`}>
              {field.label} {field.required && <span className="req-star">*</span>}
            </label>
            <select
              id={`map-${field.key}`}
              value={columnMap[field.key] ?? -1}
              onChange={(e) => handleMapChange(field.key, Number(e.target.value))}
            >
              <option value={-1}>-- Unmapped --</option>
              {headers.map((header, idx) => (
                <option key={`${header}-${idx}`} value={idx}>
                  {header}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      {missingRequiredFields.length > 0 && (
        <div className="mapping-warning" role="alert">
          Map required fields: {missingRequiredFields.map((f) => f.label).join(', ')}
        </div>
      )}
      <div className="preview-controls">
        <label>
          <input
            type="checkbox"
            checked={skipInvalidRows}
            onChange={(e) => setSkipInvalidRows(e.target.checked)}
          />
          Skip rows with invalid cells
        </label>
        <button type="button" disabled={!canSubmit} onClick={handleImport}>
          Import {skipInvalidRows ? rows.length - invalidCount : rows.length} Rows
        </button>
      </div>
      <table className="preview-table">
        <thead>
          <tr>
            <th>#</th>
            {schema.map((field) => (
              <th key={field.key}>{field.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {previewRows.map((item, rowIdx) => (
            <tr key={rowIdx} className={item.hasErrors ? 'row-invalid' : 'row-ok'}>
              <td>{rowIdx + 1}</td>
              {schema.map((field) => (
                <td key={field.key} title={item.errors[field.key] ?? ''}>
                  <span>{item.record[field.key] || '-'}</span>
                  {item.errors[field.key] && <small className="cell-err">{item.errors[field.key]}</small>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};
