import React, { useState } from 'react';

export const InventorySkuMatrixTable = (props: any) => {
  const [q, setQ] = useState<string>('');
  const [lowOnly, setLowOnly] = useState<boolean>(false);
  const [activeKey, setActiveKey] = useState<string>('');

  const rows: any[] = Array.isArray(props.rows) ? props.rows : [];
  const cols: string[] = Array.isArray(props.sizeColumns) ? props.sizeColumns : [];
  const limit = typeof props.lowStockThreshold === 'number' ? props.lowStockThreshold : 5;

  const visibleRows = rows.filter((r: any) => {
    const txt = q.trim().toLowerCase();
    const hit =
      txt === '' ||
      String(r.sku || '').toLowerCase().indexOf(txt) >= 0 ||
      String(r.barcodeEan13 || '').indexOf(txt) >= 0 ||
      String(r.productName || '').toLowerCase().indexOf(txt) >= 0 ||
      String(r.colorName || '').toLowerCase().indexOf(txt) >= 0;
    if (!hit) return false;
    if (!lowOnly) return true;
    for (let i = 0; i < cols.length; i++) {
      const cell = r.variants ? r.variants[cols[i]] : null;
      const avail = cell ? Math.max(0, (cell.quantity || 0) - (cell.reserved || 0)) : 0;
      if (avail <= limit) return true;
    }
    return false;
  });

  return (
    <div style={{ padding: '12px', border: '1px solid #d1d5db' }}>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
        <input type="text" value={q} placeholder="Search SKU or barcode..." onChange={(e) => setQ(e.target.value)} />
        <label>
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
          Low Stock ({limit} or less)
        </label>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>SKU / Barcode</th>
            <th>Product</th>
            {cols.map((sz: string) => (
              <th key={sz}>{sz}</th>
            ))}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((r: any) => {
            let rowAvail = 0;
            for (let i = 0; i < cols.length; i++) {
              const v = r.variants ? r.variants[cols[i]] : null;
              if (v) rowAvail += Math.max(0, (v.quantity || 0) - (v.reserved || 0));
            }
            return (
              <tr key={r.sku}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div>
                      {String(r.barcodeEan13 || '').split('').map((ch: string, idx: number) => (
                        <span
                          key={idx}
                          style={{
                            display: 'inline-block',
                            width: `${((ch.charCodeAt(0) + idx) % 3) + 1}px`,
                            height: '16px',
                            backgroundColor: '#000',
                            marginRight: '1px',
                          }}
                        />
                      ))}
                    </div>
                    <div>
                      <strong>{r.sku}</strong> <small>{r.barcodeEan13}</small>
                    </div>
                  </div>
                </td>
                <td>
                  {r.productName} ({r.colorName})
                </td>
                {cols.map((sz: string) => {
                  const cell = r.variants ? r.variants[sz] : null;
                  const avail = cell ? Math.max(0, (cell.quantity || 0) - (cell.reserved || 0)) : 0;
                  const cellId = `${r.sku}::${sz}`;
                  return !cell ? (
                    <td key={sz}>--</td>
                  ) : (
                    <td
                      key={sz}
                      style={{
                        backgroundColor:
                          avail <= 0 ? '#fee2e2' : avail <= limit ? '#fef3c7' : activeKey === cellId ? '#dbeafe' : '#ecfdf5',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveKey(cellId);
                          if (props.onSelectCell) props.onSelectCell(r.sku, sz, cell);
                        }}
                      >
                        {avail}/{cell.quantity}
                      </button>
                      {props.onUpdateStock ? (
                        <span>
                          <button type="button" onClick={() => props.onUpdateStock(r.sku, sz, Math.max(0, (cell.quantity || 0) - 1))}>
                            -
                          </button>
                          <button type="button" onClick={() => props.onUpdateStock(r.sku, sz, (cell.quantity || 0) + 1)}>
                            +
                          </button>
                        </span>
                      ) : null}
                    </td>
                  );
                })}
                <td>{rowAvail}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2}>Totals</td>
            {cols.map((sz: string) => {
              let colSum = 0;
              for (let i = 0; i < visibleRows.length; i++) {
                const c = visibleRows[i].variants ? visibleRows[i].variants[sz] : null;
                if (c) colSum += Math.max(0, (c.quantity || 0) - (c.reserved || 0));
              }
              return <td key={sz}>{colSum}</td>;
            })}
            <td>
              {visibleRows.reduce((acc: number, row: any) => {
                let s = 0;
                for (let j = 0; j < cols.length; j++) {
                  const v = row.variants ? row.variants[cols[j]] : null;
                  if (v) s += Math.max(0, (v.quantity || 0) - (v.reserved || 0));
                }
                return acc + s;
              }, 0)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};
