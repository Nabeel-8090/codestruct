import React, { useState } from 'react';

export function CsvImportMapper(props: any) {
  const [mapping, setMapping] = useState<any>(() => {
    const init: any = {};
    const fields = props.schema || [];
    const cols = props.headers || [];
    for (let i = 0; i < fields.length; i++) {
      let found = -1;
      for (let j = 0; j < cols.length; j++) {
        if (String(cols[j]).trim().toLowerCase() === String(fields[i].key).toLowerCase()) {
          found = j;
          break;
        }
      }
      init[fields[i].key] = found;
    }
    return init;
  });
  const [ignoreBroken, setIgnoreBroken] = useState<any>(false);
  const [previewLimit, setPreviewLimit] = useState<any>(props.maxPreviewRows || 10);

  const schemaList = props.schema || [];
  const rawRows = props.rows || [];
  const colHeaders = props.headers || [];

  const missingReq: string[] = [];
  for (let i = 0; i < schemaList.length; i++) {
    const f = schemaList[i];
    if (f.required && (mapping[f.key] === undefined || mapping[f.key] < 0)) {
      missingReq.push(f.label);
    }
  }

  const parsedRows: any[] = [];
  let errorRowTotal = 0;
  for (let r = 0; r < rawRows.length; r++) {
    const row = rawRows[r] || [];
    const obj: any = {};
    const errs: any = {};
    let rowFailed = false;
    for (let c = 0; c < schemaList.length; c++) {
      const fld = schemaList[c];
      const idx = mapping[fld.key] !== undefined ? mapping[fld.key] : -1;
      const val = idx >= 0 && row[idx] !== undefined ? String(row[idx]).trim() : '';
      obj[fld.key] = val;
      if (fld.required && val === '') {
        errs[fld.key] = 'Required value missing';
        rowFailed = true;
      } else if (val !== '') {
        if (fld.type === 'number' && isNaN(Number(val))) {
          errs[fld.key] = 'Expected numeric value';
          rowFailed = true;
        } else if (fld.type === 'email' && (val.indexOf('@') < 1 || val.indexOf('.') < 3)) {
          errs[fld.key] = 'Invalid email address';
          rowFailed = true;
        } else if (fld.type === 'date' && isNaN(Date.parse(val))) {
          errs[fld.key] = 'Invalid date format';
          rowFailed = true;
        }
      }
    }
    if (rowFailed) errorRowTotal++;
    parsedRows.push({ data: obj, errs: errs, invalid: rowFailed });
  }

  const visibleRows = parsedRows.slice(0, previewLimit);

  return (
    <div className="csv-mapper">
      <div className="csv-mapper-header">
        <h3>CSV Column Mapping</h3>
        <span className="row-stats">
          {rawRows.length} total rows, {errorRowTotal} with validation issues
        </span>
      </div>

      <div className="mapping-grid">
        {schemaList.map((fld: any) => (
          <div key={fld.key} className="mapping-row">
            <label>
              {fld.label} {fld.required ? <span className="req-star">*</span> : null}
            </label>
            <select
              value={mapping[fld.key] !== undefined ? mapping[fld.key] : -1}
              onChange={(e: any) => {
                const copy = { ...mapping };
                copy[fld.key] = parseInt(e.target.value, 10);
                setMapping(copy);
              }}
            >
              <option value={-1}>-- Unmapped --</option>
              {colHeaders.map((h: any, idx: number) => (
                <option key={idx} value={idx}>
                  {h}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {missingReq.length > 0 ? (
        <div className="mapping-warning">Map required fields: {missingReq.join(', ')}</div>
      ) : null}

      <div className="preview-controls">
        <label>
          <input
            type="checkbox"
            checked={ignoreBroken}
            onChange={(e: any) => setIgnoreBroken(e.target.checked)}
          />
          Skip rows with invalid cells
        </label>
        <select
          value={previewLimit}
          onChange={(e: any) => setPreviewLimit(Number(e.target.value))}
        >
          <option value={5}>Show 5</option>
          <option value={10}>Show 10</option>
          <option value={25}>Show 25</option>
        </select>
        <button
          type="button"
          disabled={
            missingReq.length > 0 ||
            (!ignoreBroken && errorRowTotal > 0) ||
            parsedRows.length === 0
          }
          onClick={() => {
            const finalOut: any[] = [];
            for (let i = 0; i < parsedRows.length; i++) {
              if (ignoreBroken && parsedRows[i].invalid) continue;
              finalOut.push(parsedRows[i].data);
            }
            if (props.onConfirmImport) props.onConfirmImport(finalOut);
          }}
        >
          Import {ignoreBroken ? rawRows.length - errorRowTotal : rawRows.length} Rows
        </button>
      </div>

      <table className="preview-table">
        <thead>
          <tr>
            <th>#</th>
            {schemaList.map((f: any) => (
              <th key={f.key}>{f.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((item: any, idx: number) => (
            <tr key={idx} className={item.invalid ? 'row-invalid' : 'row-ok'}>
              <td>{idx + 1}</td>
              {schemaList.map((f: any) => (
                <td key={f.key} title={item.errs[f.key] || ''}>
                  <span>{item.data[f.key] ? item.data[f.key] : '-'}</span>
                  {item.errs[f.key] ? <small className="cell-err">{item.errs[f.key]}</small> : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
