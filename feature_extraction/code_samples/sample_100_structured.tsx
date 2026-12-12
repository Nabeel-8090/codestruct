import React, { useCallback, useMemo, useState } from 'react';

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type SalesChannel = 'web' | 'mobile' | 'marketplace';

export interface OrderLineItem {
  id: string;
  sku: string;
  title: string;
  quantity: number;
  unitPriceCents: number;
  refundedQuantity: number;
}

export interface ShipmentInfo {
  carrier: string;
  trackingNumber: string;
  shippedAt: string | null;
}

export interface RefundRecord {
  id: string;
  amountCents: number;
  reason: string;
  createdAt: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  channel: SalesChannel;
  status: OrderStatus;
  createdAt: string;
  currency: string;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  refundedCents: number;
  items: OrderLineItem[];
  shipment: ShipmentInfo | null;
  refunds: RefundRecord[];
}

export interface PartialRefundPayload {
  orderId: string;
  amountCents: number;
  reason: string;
  itemQuantities: Record<string, number>;
}

export interface FulfillmentUpdatePayload {
  orderId: string;
  carrier: string;
  trackingNumber: string;
  nextStatus: OrderStatus;
}

export interface AdminOrderConsoleProps {
  orders: AdminOrder[];
  carriers?: string[];
  onUpdateFulfillment: (payload: FulfillmentUpdatePayload) => void;
  onSubmitPartialRefund: (payload: PartialRefundPayload) => void;
  onExportOrders?: (orders: AdminOrder[]) => void;
}

type SortField = 'createdAt' | 'totalCents' | 'orderNumber';
type SortDirection = 'asc' | 'desc';

const DEFAULT_CARRIERS = ['UPS', 'FedEx', 'DHL', 'USPS'];
const REFUND_REASONS = [
  'Damaged in transit',
  'Wrong item shipped',
  'Customer changed mind',
  'Late delivery adjustment',
  'Inventory shortage',
];
const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

function formatMoney(cents: number, currency = 'USD'): string {
  return `${currency} $${(cents / 100).toFixed(2)}`;
}

function formatIsoDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toISOString().slice(0, 10);
}

function computeRemainingRefundable(order: AdminOrder): number {
  return Math.max(0, order.totalCents - order.refundedCents);
}

const OrderMetricsBar: React.FC<{
  orderCount: number;
  grossCents: number;
  refundedCents: number;
  openFulfillmentCount: number;
}> = ({ orderCount, grossCents, refundedCents, openFulfillmentCount }) => (
  <div className="order-metrics-bar">
    <div className="metric-card"><span className="metric-label">Matching Orders</span><strong className="metric-value">{orderCount}</strong></div>
    <div className="metric-card"><span className="metric-label">Gross Volume</span><strong className="metric-value">{formatMoney(grossCents)}</strong></div>
    <div className="metric-card"><span className="metric-label">Total Refunded</span><strong className="metric-value">{formatMoney(refundedCents)}</strong></div>
    <div className="metric-card"><span className="metric-label">Awaiting Fulfillment</span><strong className="metric-value">{openFulfillmentCount}</strong></div>
  </div>
);

const OrderFilterToolbar: React.FC<{
  searchQuery: string;
  statusFilter: OrderStatus | 'all';
  channelFilter: SalesChannel | 'all';
  sortField: SortField;
  sortDir: SortDirection;
  onSearchChange: (val: string) => void;
  onStatusChange: (val: OrderStatus | 'all') => void;
  onChannelChange: (val: SalesChannel | 'all') => void;
  onSortChange: (field: SortField) => void;
  onReset: () => void;
  onExport?: () => void;
}> = ({
  searchQuery,
  statusFilter,
  channelFilter,
  sortField,
  sortDir,
  onSearchChange,
  onStatusChange,
  onChannelChange,
  onSortChange,
  onReset,
  onExport,
}) => (
  <div className="order-filter-toolbar">
    <input
      type="search"
      placeholder="Search order #, customer name, or email..."
      value={searchQuery}
      onChange={(e) => onSearchChange(e.target.value)}
    />
    <select
      aria-label="Filter by status"
      value={statusFilter}
      onChange={(e) => onStatusChange(e.target.value as OrderStatus | 'all')}
    >
      <option value="all">All Statuses</option>
      {Object.entries(STATUS_LABELS).map(([key, label]) => (
        <option key={key} value={key}>{label}</option>
      ))}
    </select>
    <select
      aria-label="Filter by channel"
      value={channelFilter}
      onChange={(e) => onChannelChange(e.target.value as SalesChannel | 'all')}
    >
      <option value="all">All Channels</option>
      <option value="web">Web Store</option>
      <option value="mobile">Mobile App</option>
      <option value="marketplace">Marketplace</option>
    </select>
    <button type="button" onClick={() => onSortChange('createdAt')}>
      Date {sortField === 'createdAt' ? `(${sortDir})` : ''}
    </button>
    <button type="button" onClick={() => onSortChange('totalCents')}>
      Total {sortField === 'totalCents' ? `(${sortDir})` : ''}
    </button>
    <button type="button" onClick={onReset}>Reset</button>
    {onExport && <button type="button" onClick={onExport}>Export CSV</button>}
  </div>
);

const OrderTable: React.FC<{
  orders: AdminOrder[];
  selectedOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
}> = ({ orders, selectedOrderId, onSelectOrder }) => (
  <table className="orders-table">
    <thead>
      <tr>
        <th>Order #</th>
        <th>Date</th>
        <th>Customer</th>
        <th>Channel</th>
        <th>Status</th>
        <th>Items</th>
        <th>Total</th>
        <th>Refunded</th>
        <th>Action</th>
      </tr>
    </thead>
    <tbody>
      {orders.length === 0 ? (
        <tr>
          <td colSpan={9} className="empty-table-cell">No orders match the active filters.</td>
        </tr>
      ) : (
        orders.map((order) => (
          <tr key={order.id} className={order.id === selectedOrderId ? 'order-row selected' : 'order-row'}>
            <td>{order.orderNumber}</td>
            <td>{formatIsoDate(order.createdAt)}</td>
            <td>
              <div>{order.customerName}</div>
              <small>{order.customerEmail}</small>
            </td>
            <td>{order.channel}</td>
            <td><span className={`status-pill status-${order.status}`}>{STATUS_LABELS[order.status]}</span></td>
            <td>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
            <td>{formatMoney(order.totalCents, order.currency)}</td>
            <td>{formatMoney(order.refundedCents, order.currency)}</td>
            <td><button type="button" onClick={() => onSelectOrder(order.id)}>Manage</button></td>
          </tr>
        ))
      )}
    </tbody>
  </table>
);

const FulfillmentPanel: React.FC<{
  order: AdminOrder;
  carriers: string[];
  onSave: (payload: FulfillmentUpdatePayload) => void;
}> = ({ order, carriers, onSave }) => {
  const [carrier, setCarrier] = useState(order.shipment?.carrier ?? carriers[0] ?? 'UPS');
  const [trackingNumber, setTrackingNumber] = useState(order.shipment?.trackingNumber ?? '');
  const [nextStatus, setNextStatus] = useState<OrderStatus>(order.status);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ orderId: order.id, carrier, trackingNumber: trackingNumber.trim(), nextStatus });
  };

  return (
    <form className="fulfillment-panel" onSubmit={handleSubmit}>
      <h4>Fulfillment & Tracking</h4>
      <div className="form-row">
        <label htmlFor="carrier-select">Carrier</label>
        <select id="carrier-select" value={carrier} onChange={(e) => setCarrier(e.target.value)}>
          {carriers.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="form-row">
        <label htmlFor="tracking-input">Tracking Number</label>
        <input
          id="tracking-input"
          type="text"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          placeholder="Enter carrier tracking code"
        />
      </div>
      <div className="form-row">
        <label htmlFor="status-select">Order Status</label>
        <select
          id="status-select"
          value={nextStatus}
          onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
        >
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>
      <button type="submit">Update Fulfillment</button>
    </form>
  );
};

const PartialRefundDialog: React.FC<{
  order: AdminOrder;
  onClose: () => void;
  onConfirm: (payload: PartialRefundPayload) => void;
}> = ({ order, onClose, onConfirm }) => {
  const remainingCents = computeRemainingRefundable(order);
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({});
  const [customAdjustmentDollars, setCustomAdjustmentDollars] = useState('0');
  const [reason, setReason] = useState(REFUND_REASONS[0]);

  const itemsRefundCents = useMemo(
    () => order.items.reduce((sum, item) => sum + (selectedQuantities[item.id] ?? 0) * item.unitPriceCents, 0),
    [order.items, selectedQuantities]
  );

  const adjustmentCents = Math.round((Number(customAdjustmentDollars) || 0) * 100);
  const totalRequestedCents = Math.max(0, itemsRefundCents + adjustmentCents);
  const exceedsLimit = totalRequestedCents > remainingCents;
  const isZero = totalRequestedCents <= 0;

  const handleQtyChange = (item: OrderLineItem, nextQty: number) => {
    const maxQty = Math.max(0, item.quantity - item.refundedQuantity);
    setSelectedQuantities((prev) => ({ ...prev, [item.id]: Math.min(maxQty, Math.max(0, nextQty)) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (exceedsLimit || isZero) return;
    onConfirm({ orderId: order.id, amountCents: totalRequestedCents, reason, itemQuantities: selectedQuantities });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Partial refund">
      <form className="refund-dialog" onSubmit={handleSubmit}>
        <header className="dialog-header">
          <h3>Issue Partial Refund — {order.orderNumber}</h3>
          <button type="button" onClick={onClose}>Close</button>
        </header>
        <p className="refund-balance">
          Remaining refundable balance: {formatMoney(remainingCents, order.currency)}
        </p>
        <table className="refund-items-table">
          <thead>
            <tr><th>Item</th><th>Unit Price</th><th>Eligible Qty</th><th>Refund Qty</th></tr>
          </thead>
          <tbody>
            {order.items.map((item) => {
              const eligible = Math.max(0, item.quantity - item.refundedQuantity);
              return (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{formatMoney(item.unitPriceCents, order.currency)}</td>
                  <td>{eligible}</td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      max={eligible}
                      value={selectedQuantities[item.id] ?? 0}
                      onChange={(e) => handleQtyChange(item, Number(e.target.value))}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="refund-extras">
          <label>
            Shipping / Courtesy Adjustment ({order.currency})
            <input
              type="number"
              step="0.01"
              value={customAdjustmentDollars}
              onChange={(e) => setCustomAdjustmentDollars(e.target.value)}
            />
          </label>
          <label>
            Refund Reason
            <select value={reason} onChange={(e) => setReason(e.target.value)}>
              {REFUND_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </label>
        </div>
        <div className="refund-total-row">
          <strong>Requested Refund: {formatMoney(totalRequestedCents, order.currency)}</strong>
          {exceedsLimit && <span className="refund-error">Exceeds refundable order balance.</span>}
        </div>
        <footer className="dialog-actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" disabled={exceedsLimit || isZero}>Confirm Refund</button>
        </footer>
      </form>
    </div>
  );
};

const OrderDetailDrawer: React.FC<{
  order: AdminOrder;
  carriers: string[];
  onClose: () => void;
  onUpdateFulfillment: (payload: FulfillmentUpdatePayload) => void;
  onOpenRefundDialog: () => void;
}> = ({ order, carriers, onClose, onUpdateFulfillment, onOpenRefundDialog }) => {
  const refundableBalance = computeRemainingRefundable(order);
  return (
    <aside className="order-drawer" aria-label={`Order ${order.orderNumber} details`}>
      <header className="drawer-header">
        <div>
          <h3>Order {order.orderNumber}</h3>
          <span className={`status-pill status-${order.status}`}>{STATUS_LABELS[order.status]}</span>
        </div>
        <button type="button" onClick={onClose}>Close</button>
      </header>
      <section className="drawer-section">
        <h4>Customer & Destination</h4>
        <p>{order.customerName} ({order.customerEmail})</p>
        <p>{order.shippingAddress}</p>
      </section>
      <section className="drawer-section">
        <h4>Line Items</h4>
        <table className="drawer-items-table">
          <thead>
            <tr><th>SKU</th><th>Product</th><th>Qty</th><th>Price</th></tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td>{item.sku}</td>
                <td>{item.title}</td>
                <td>
                  {item.quantity}
                  {item.refundedQuantity > 0 && ` (${item.refundedQuantity} refunded)`}
                </td>
                <td>{formatMoney(item.unitPriceCents * item.quantity, order.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="drawer-section">
        <FulfillmentPanel key={order.id} order={order} carriers={carriers} onSave={onUpdateFulfillment} />
      </section>
      <section className="drawer-section">
        <div className="refund-section-head">
          <h4>Financials & Refunds</h4>
          <button type="button" disabled={refundableBalance <= 0} onClick={onOpenRefundDialog}>Issue Partial Refund</button>
        </div>
        <p>Subtotal: {formatMoney(order.subtotalCents, order.currency)}</p>
        <p>Shipping: {formatMoney(order.shippingCents, order.currency)}</p>
        <p>Tax: {formatMoney(order.taxCents, order.currency)}</p>
        <p><strong>Total: {formatMoney(order.totalCents, order.currency)}</strong></p>
        <p>Refunded: {formatMoney(order.refundedCents, order.currency)}</p>
        {order.refunds.length > 0 && (
          <ul className="refund-history">
            {order.refunds.map((ref) => (
              <li key={ref.id}>{formatIsoDate(ref.createdAt)} — {formatMoney(ref.amountCents, order.currency)} ({ref.reason})</li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
};

export const AdminOrderConsole: React.FC<AdminOrderConsoleProps> = ({
  orders,
  carriers = DEFAULT_CARRIERS,
  onUpdateFulfillment,
  onSubmitPartialRefund,
  onExportOrders,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [channelFilter, setChannelFilter] = useState<SalesChannel | 'all'>('all');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (channelFilter !== 'all' && order.channel !== channelFilter) return false;
      if (!query) return true;
      return (
        order.orderNumber.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.customerEmail.toLowerCase().includes(query)
      );
    });
    return [...list].sort((a, b) => {
      const factor = sortDir === 'asc' ? 1 : -1;
      if (sortField === 'totalCents') return (a.totalCents - b.totalCents) * factor;
      if (sortField === 'orderNumber') return a.orderNumber.localeCompare(b.orderNumber) * factor;
      return a.createdAt.localeCompare(b.createdAt) * factor;
    });
  }, [orders, searchQuery, statusFilter, channelFilter, sortField, sortDir]);

  const metrics = useMemo(
    () =>
      filteredOrders.reduce(
        (acc, order) => {
          acc.grossCents += order.totalCents;
          acc.refundedCents += order.refundedCents;
          if (order.status === 'pending' || order.status === 'processing') acc.openFulfillmentCount += 1;
          return acc;
        },
        { grossCents: 0, refundedCents: 0, openFulfillmentCount: 0 }
      ),
    [filteredOrders]
  );

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  const handleSortChange = useCallback(
    (field: SortField) => {
      if (sortField === field) setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      else {
        setSortField(field);
        setSortDir('desc');
      }
    },
    [sortField]
  );

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('all');
    setChannelFilter('all');
  }, []);

  const handleConfirmRefund = useCallback(
    (payload: PartialRefundPayload) => {
      onSubmitPartialRefund(payload);
      setRefundDialogOpen(false);
    },
    [onSubmitPartialRefund]
  );

  return (
    <div className="admin-order-console">
      <OrderMetricsBar
        orderCount={filteredOrders.length}
        grossCents={metrics.grossCents}
        refundedCents={metrics.refundedCents}
        openFulfillmentCount={metrics.openFulfillmentCount}
      />
      <OrderFilterToolbar
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        channelFilter={channelFilter}
        sortField={sortField}
        sortDir={sortDir}
        onSearchChange={setSearchQuery}
        onStatusChange={setStatusFilter}
        onChannelChange={setChannelFilter}
        onSortChange={handleSortChange}
        onReset={handleResetFilters}
        onExport={onExportOrders ? () => onExportOrders(filteredOrders) : undefined}
      />
      <div className="console-workspace">
        <OrderTable
          orders={filteredOrders}
          selectedOrderId={selectedOrderId}
          onSelectOrder={(id) => {
            setSelectedOrderId(id);
            setRefundDialogOpen(false);
          }}
        />
        {selectedOrder && (
          <OrderDetailDrawer
            order={selectedOrder}
            carriers={carriers}
            onClose={() => {
              setSelectedOrderId(null);
              setRefundDialogOpen(false);
            }}
            onUpdateFulfillment={onUpdateFulfillment}
            onOpenRefundDialog={() => setRefundDialogOpen(true)}
          />
        )}
      </div>
      {selectedOrder && refundDialogOpen && (
        <PartialRefundDialog
          order={selectedOrder}
          onClose={() => setRefundDialogOpen(false)}
          onConfirm={handleConfirmRefund}
        />
      )}
    </div>
  );
};
