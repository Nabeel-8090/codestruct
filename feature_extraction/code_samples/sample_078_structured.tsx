import React, { useMemo, useState } from 'react';

export type StockLevel = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface VariantStockCell {
  size: string;
  quantity: number;
  reserved: number;
  binLocation: string;
}

export interface InventorySkuRow {
  sku: string;
  barcodeEan13: string;
  productName: string;
  colorName: string;
  variants: Record<string, VariantStockCell>;
}

export interface InventoryMatrixProps {
  rows: InventorySkuRow[];
  sizeColumns: string[];
  lowStockThreshold?: number;
  onSelectCell?: (sku: string, size: string, cell: VariantStockCell) => void;
  onUpdateStock?: (sku: string, size: string, nextQuantity: number) => void;
}

const getAvailableStock = (cell?: VariantStockCell): number =>
  cell ? Math.max(0, cell.quantity - cell.reserved) : 0;

const classifyStockLevel = (available: number, lowThreshold: number): StockLevel => {
  if (available <= 0) return 'out_of_stock';
  if (available <= lowThreshold) return 'low_stock';
  return 'in_stock';
};

const SkuBarcodeTag: React.FC<{ sku: string; barcodeEan13: string }> = ({ sku, barcodeEan13 }) => {
  const stripeWidths = useMemo(
    () => Array.from(barcodeEan13).map((ch, idx) => ((ch.charCodeAt(0) + idx) % 3) + 1),
    [barcodeEan13]
  );

  return (
    <div className="sku-barcode-tag">
      <div className="sku-barcode-bars" aria-hidden="true">
        {stripeWidths.map((width, idx) => (
          <span
            key={`${barcodeEan13}-${idx}`}
            style={{ display: 'inline-block', width: `${width}px`, height: '18px', background: '#111827', marginRight: '1px' }}
          />
        ))}
      </div>
      <strong>{sku}</strong> <small>{barcodeEan13}</small>
    </div>
  );
};

const StockMatrixCell: React.FC<{
  sku: string;
  size: string;
  cell?: VariantStockCell;
  lowStockThreshold: number;
  onSelect?: (sku: string, size: string, cell: VariantStockCell) => void;
  onAdjust?: (sku: string, size: string, nextQuantity: number) => void;
}> = ({ sku, size, cell, lowStockThreshold, onSelect, onAdjust }) => {
  if (!cell) return <td className="stock-cell stock-cell--empty">--</td>;
  const available = getAvailableStock(cell);
  const level = classifyStockLevel(available, lowStockThreshold);

  return (
    <td className={`stock-cell stock-cell--${level}`} title={`Bin ${cell.binLocation}`}>
      <button type="button" onClick={() => onSelect?.(sku, size, cell)}>
        {available}/{cell.quantity}
      </button>
      {onAdjust && (
        <span className="stock-cell__controls">
          <button type="button" aria-label={`Decrease ${sku} ${size}`} onClick={() => onAdjust(sku, size, Math.max(0, cell.quantity - 1))}>-</button>
          <button type="button" aria-label={`Increase ${sku} ${size}`} onClick={() => onAdjust(sku, size, cell.quantity + 1)}>+</button>
        </span>
      )}
    </td>
  );
};

export const InventorySkuMatrixTable: React.FC<InventoryMatrixProps> = ({
  rows,
  sizeColumns,
  lowStockThreshold = 5,
  onSelectCell,
  onUpdateStock,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyLowStock, setOnlyLowStock] = useState<boolean>(false);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      const matches =
        !q ||
        row.sku.toLowerCase().includes(q) ||
        row.barcodeEan13.includes(q) ||
        row.productName.toLowerCase().includes(q) ||
        row.colorName.toLowerCase().includes(q);
      if (!matches) return false;
      if (!onlyLowStock) return true;
      return sizeColumns.some((size) => getAvailableStock(row.variants[size]) <= lowStockThreshold);
    });
  }, [rows, searchQuery, onlyLowStock, sizeColumns, lowStockThreshold]);

  const columnTotals = useMemo(
    () => sizeColumns.map((size) => filteredRows.reduce((sum, row) => sum + getAvailableStock(row.variants[size]), 0)),
    [filteredRows, sizeColumns]
  );

  return (
    <section className="inventory-matrix-wrapper">
      <header className="inventory-matrix-toolbar">
        <input type="search" value={searchQuery} placeholder="Filter by SKU, EAN-13, product, or color" onChange={(e) => setSearchQuery(e.target.value)} />
        <label>
          <input type="checkbox" checked={onlyLowStock} onChange={(e) => setOnlyLowStock(e.target.checked)} />
          Show low or empty stock only
        </label>
      </header>
      <table className="inventory-matrix-table">
        <thead>
          <tr>
            <th>SKU &amp; Barcode</th>
            <th>Item / Color</th>
            {sizeColumns.map((size) => <th key={size}>{size}</th>)}
            <th>Total Available</th>
          </tr>
        </thead>
        <tbody>
          {filteredRows.map((row) => {
            const rowTotal = sizeColumns.reduce((sum, size) => sum + getAvailableStock(row.variants[size]), 0);
            return (
              <tr key={row.sku}>
                <td><SkuBarcodeTag sku={row.sku} barcodeEan13={row.barcodeEan13} /></td>
                <td>{row.productName} <small>({row.colorName})</small></td>
                {sizeColumns.map((size) => (
                  <StockMatrixCell
                    key={`${row.sku}-${size}`}
                    sku={row.sku}
                    size={size}
                    cell={row.variants[size]}
                    lowStockThreshold={lowStockThreshold}
                    onSelect={onSelectCell}
                    onAdjust={onUpdateStock}
                  />
                ))}
                <td><strong>{rowTotal}</strong></td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2}>Column Totals</td>
            {columnTotals.map((total, idx) => <td key={sizeColumns[idx]}>{total}</td>)}
            <td>{columnTotals.reduce((acc, val) => acc + val, 0)}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
};
