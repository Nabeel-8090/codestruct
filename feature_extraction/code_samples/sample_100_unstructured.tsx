import React, { useState } from 'react';

export function AdminOrderConsole(props: any) {
  const [query, setQuery] = useState<any>('');
  const [statusVal, setStatusVal] = useState<any>('all');
  const [channelVal, setChannelVal] = useState<any>('all');
  const [sortBy, setSortBy] = useState<any>('createdAt');
  const [sortOrder, setSortOrder] = useState<any>('desc');
  const [activeId, setActiveId] = useState<any>(null);
  const [carrierVal, setCarrierVal] = useState<any>('UPS');
  const [trackingVal, setTrackingVal] = useState<any>('');
  const [nextStatusVal, setNextStatusVal] = useState<any>('pending');
  const [showRefundModal, setShowRefundModal] = useState<any>(false);
  const [refundQtys, setRefundQtys] = useState<any>({});
  const [adjDollars, setAdjDollars] = useState<any>('0');
  const [refundReason, setRefundReason] = useState<any>('Damaged in transit');
  const [toastText, setToastText] = useState<any>('');

  const allOrders = props.orders || [];
  const carrierOptions = props.carriers || ['UPS', 'FedEx', 'DHL', 'USPS'];
  const qLower = String(query || '').trim().toLowerCase();

  const visibleOrders: any[] = [];
  for (let i = 0; i < allOrders.length; i++) {
    const o = allOrders[i];
    if (statusVal !== 'all' && o.status !== statusVal) continue;
    if (channelVal !== 'all' && o.channel !== channelVal) continue;
    if (qLower !== '') {
      const oNum = o.orderNumber ? String(o.orderNumber).toLowerCase() : '';
      const cName = o.customerName ? String(o.customerName).toLowerCase() : '';
      const cMail = o.customerEmail ? String(o.customerEmail).toLowerCase() : '';
      if (oNum.indexOf(qLower) < 0 && cName.indexOf(qLower) < 0 && cMail.indexOf(qLower) < 0) {
        continue;
      }
    }
    visibleOrders.push(o);
  }

  visibleOrders.sort((a: any, b: any) => {
    const mul = sortOrder === 'asc' ? 1 : -1;
    if (sortBy === 'totalCents') {
      return ((a.totalCents || 0) - (b.totalCents || 0)) * mul;
    }
    if (sortBy === 'orderNumber') {
      return String(a.orderNumber).localeCompare(String(b.orderNumber)) * mul;
    }
    return String(a.createdAt).localeCompare(String(b.createdAt)) * mul;
  });

  let grossSum = 0;
  let refundSum = 0;
  let openFulfill = 0;
  for (let i = 0; i < visibleOrders.length; i++) {
    grossSum += visibleOrders[i].totalCents || 0;
    refundSum += visibleOrders[i].refundedCents || 0;
    if (visibleOrders[i].status === 'pending' || visibleOrders[i].status === 'processing') {
      openFulfill++;
    }
  }

  let selectedOrder: any = null;
  for (let i = 0; i < allOrders.length; i++) {
    if (allOrders[i].id === activeId) {
      selectedOrder = allOrders[i];
      break;
    }
  }

  let calcItemsCents = 0;
  if (selectedOrder && selectedOrder.items) {
    for (let i = 0; i < selectedOrder.items.length; i++) {
      const it = selectedOrder.items[i];
      const q = refundQtys[it.id] ? Number(refundQtys[it.id]) : 0;
      calcItemsCents += q * (it.unitPriceCents || 0);
    }
  }
  const extraCents = Math.round((parseFloat(adjDollars) || 0) * 100);
  const requestedRefundCents = calcItemsCents + extraCents > 0 ? calcItemsCents + extraCents : 0;
  const maxRefundableCents = selectedOrder
    ? Math.max(0, (selectedOrder.totalCents || 0) - (selectedOrder.refundedCents || 0))
    : 0;

  return (
    <div className="admin-order-console">
      {toastText ? (
        <div className="console-toast">
          <span>{toastText}</span>
          <button type="button" onClick={() => setToastText('')}>
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="order-metrics-bar">
        <div className="metric-card">
          <span className="metric-label">Matching Orders</span>
          <strong className="metric-value">{visibleOrders.length}</strong>
        </div>
        <div className="metric-card">
          <span className="metric-label">Gross Volume</span>
          <strong className="metric-value">{'USD $' + (grossSum / 100).toFixed(2)}</strong>
        </div>
        <div className="metric-card">
          <span className="metric-label">Total Refunded</span>
          <strong className="metric-value">{'USD $' + (refundSum / 100).toFixed(2)}</strong>
        </div>
        <div className="metric-card">
          <span className="metric-label">Awaiting Fulfillment</span>
          <strong className="metric-value">{openFulfill}</strong>
        </div>
      </div>

      <div className="order-filter-toolbar">
        <input
          type="text"
          placeholder="Search order #, customer name, or email..."
          value={query}
          onChange={(e: any) => setQuery(e.target.value)}
        />
        <select value={statusVal} onChange={(e: any) => setStatusVal(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
        <select value={channelVal} onChange={(e: any) => setChannelVal(e.target.value)}>
          <option value="all">All Channels</option>
          <option value="web">Web Store</option>
          <option value="mobile">Mobile App</option>
          <option value="marketplace">Marketplace</option>
        </select>
        <button
          type="button"
          onClick={() => {
            if (sortBy === 'createdAt') {
              setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
            } else {
              setSortBy('createdAt');
              setSortOrder('desc');
            }
          }}
        >
          Date {sortBy === 'createdAt' ? '(' + sortOrder + ')' : ''}
        </button>
        <button
          type="button"
          onClick={() => {
            if (sortBy === 'totalCents') {
              setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
            } else {
              setSortBy('totalCents');
              setSortOrder('desc');
            }
          }}
        >
          Total {sortBy === 'totalCents' ? '(' + sortOrder + ')' : ''}
        </button>
        <button
          type="button"
          onClick={() => {
            setQuery('');
            setStatusVal('all');
            setChannelVal('all');
          }}
        >
          Reset
        </button>
        {props.onExportOrders ? (
          <button type="button" onClick={() => props.onExportOrders(visibleOrders)}>
            Export CSV
          </button>
        ) : null}
      </div>

      <div className="console-workspace">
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
            {visibleOrders.length === 0 ? (
              <tr>
                <td colSpan={9} className="empty-table-cell">
                  No orders match the active filters.
                </td>
              </tr>
            ) : (
              visibleOrders.map((ord: any) => {
                let itemTotal = 0;
                if (ord.items) {
                  for (let k = 0; k < ord.items.length; k++) {
                    itemTotal += ord.items[k].quantity || 0;
                  }
                }
                const stText =
                  ord.status === 'pending'
                    ? 'Pending'
                    : ord.status === 'processing'
                    ? 'Processing'
                    : ord.status === 'shipped'
                    ? 'Shipped'
                    : ord.status === 'delivered'
                    ? 'Delivered'
                    : ord.status === 'cancelled'
                    ? 'Cancelled'
                    : 'Refunded';
                const cur = ord.currency || 'USD';
                const dt = new Date(ord.createdAt);
                const dateDisplay = isNaN(dt.getTime())
                  ? String(ord.createdAt)
                  : dt.toISOString().slice(0, 10);

                return (
                  <tr
                    key={ord.id}
                    className={ord.id === activeId ? 'order-row selected' : 'order-row'}
                  >
                    <td>{ord.orderNumber}</td>
                    <td>{dateDisplay}</td>
                    <td>
                      <div>{ord.customerName}</div>
                      <small>{ord.customerEmail}</small>
                    </td>
                    <td>{ord.channel}</td>
                    <td>
                      <span className={'status-pill status-' + ord.status}>{stText}</span>
                    </td>
                    <td>{itemTotal}</td>
                    <td>{cur + ' $' + ((ord.totalCents || 0) / 100).toFixed(2)}</td>
                    <td>{cur + ' $' + ((ord.refundedCents || 0) / 100).toFixed(2)}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveId(ord.id);
                          setShowRefundModal(false);
                          setCarrierVal(
                            ord.shipment && ord.shipment.carrier
                              ? ord.shipment.carrier
                              : carrierOptions[0]
                          );
                          setTrackingVal(
                            ord.shipment && ord.shipment.trackingNumber
                              ? ord.shipment.trackingNumber
                              : ''
                          );
                          setNextStatusVal(ord.status || 'pending');
                        }}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {selectedOrder ? (
          <div className="order-drawer">
            <div className="drawer-header">
              <div>
                <h3>Order {selectedOrder.orderNumber}</h3>
                <span className={'status-pill status-' + selectedOrder.status}>
                  {selectedOrder.status === 'pending'
                    ? 'Pending'
                    : selectedOrder.status === 'processing'
                    ? 'Processing'
                    : selectedOrder.status === 'shipped'
                    ? 'Shipped'
                    : selectedOrder.status === 'delivered'
                    ? 'Delivered'
                    : selectedOrder.status === 'cancelled'
                    ? 'Cancelled'
                    : 'Refunded'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveId(null);
                  setShowRefundModal(false);
                }}
              >
                Close
              </button>
            </div>

            <div className="drawer-section">
              <h4>Customer & Destination</h4>
              <p>{selectedOrder.customerName} ({selectedOrder.customerEmail})</p>
              <p>{selectedOrder.shippingAddress}</p>
            </div>
            <div className="drawer-section">
              <h4>Line Items</h4>
              <table className="drawer-items-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedOrder.items || []).map((it: any) => (
                    <tr key={it.id}>
                      <td>{it.sku}</td>
                      <td>{it.title}</td>
                      <td>
                        {it.quantity}
                        {it.refundedQuantity > 0
                          ? ' (' + it.refundedQuantity + ' refunded)'
                          : ''}
                      </td>
                      <td>
                        {(selectedOrder.currency || 'USD') +
                          ' $' +
                          (((it.unitPriceCents || 0) * (it.quantity || 0)) / 100).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="drawer-section">
              <form
                className="fulfillment-panel"
                onSubmit={(e: any) => {
                  e.preventDefault();
                  if (props.onUpdateFulfillment) {
                    props.onUpdateFulfillment({
                      orderId: selectedOrder.id,
                      carrier: carrierVal,
                      trackingNumber: String(trackingVal || '').trim(),
                      nextStatus: nextStatusVal,
                    });
                    setToastText('Updated fulfillment for ' + selectedOrder.orderNumber);
                  }
                }}
              >
                <h4>Fulfillment & Tracking</h4>
                <div className="form-row">
                  <label>Carrier</label>
                  <select value={carrierVal} onChange={(e: any) => setCarrierVal(e.target.value)}>
                    {carrierOptions.map((c: any) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-row">
                  <label>Tracking Number</label>
                  <input
                    type="text"
                    value={trackingVal}
                    onChange={(e: any) => setTrackingVal(e.target.value)}
                    placeholder="Enter carrier tracking code"
                  />
                </div>
                <div className="form-row">
                  <label>Order Status</label>
                  <select
                    value={nextStatusVal}
                    onChange={(e: any) => setNextStatusVal(e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
                <button type="submit">Update Fulfillment</button>
              </form>
            </div>

            <div className="drawer-section">
              <div className="refund-section-head">
                <h4>Financials & Refunds</h4>
                <button
                  type="button"
                  disabled={maxRefundableCents <= 0}
                  onClick={() => {
                    setRefundQtys({});
                    setAdjDollars('0');
                    setRefundReason('Damaged in transit');
                    setShowRefundModal(true);
                  }}
                >
                  Issue Partial Refund
                </button>
              </div>
              <p>Subtotal: {(selectedOrder.currency || 'USD') + ' $' + ((selectedOrder.subtotalCents || 0) / 100).toFixed(2)}</p>
              <p>Shipping: {(selectedOrder.currency || 'USD') + ' $' + ((selectedOrder.shippingCents || 0) / 100).toFixed(2)}</p>
              <p>Tax: {(selectedOrder.currency || 'USD') + ' $' + ((selectedOrder.taxCents || 0) / 100).toFixed(2)}</p>
              <p><strong>Total: {(selectedOrder.currency || 'USD') + ' $' + ((selectedOrder.totalCents || 0) / 100).toFixed(2)}</strong></p>
              <p>Refunded: {(selectedOrder.currency || 'USD') + ' $' + ((selectedOrder.refundedCents || 0) / 100).toFixed(2)}</p>
              {selectedOrder.refunds && selectedOrder.refunds.length > 0 ? (
                <ul className="refund-history">
                  {selectedOrder.refunds.map((rf: any) => (
                    <li key={rf.id}>
                      {String(rf.createdAt).slice(0, 10)} —{' '}
                      {(selectedOrder.currency || 'USD') +
                        ' $' +
                        ((rf.amountCents || 0) / 100).toFixed(2)}{' '}
                      ({rf.reason})
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {selectedOrder && showRefundModal ? (
        <div className="modal-backdrop">
          <form
            className="refund-dialog"
            onSubmit={(e: any) => {
              e.preventDefault();
              if (requestedRefundCents <= 0 || requestedRefundCents > maxRefundableCents) return;
              if (props.onSubmitPartialRefund) {
                props.onSubmitPartialRefund({
                  orderId: selectedOrder.id,
                  amountCents: requestedRefundCents,
                  reason: refundReason,
                  itemQuantities: refundQtys,
                });
              }
              setShowRefundModal(false);
              setToastText('Submitted partial refund for ' + selectedOrder.orderNumber);
            }}
          >
            <div className="dialog-header">
              <h3>Issue Partial Refund — {selectedOrder.orderNumber}</h3>
              <button type="button" onClick={() => setShowRefundModal(false)}>
                Close
              </button>
            </div>
            <p className="refund-balance">
              Remaining refundable balance:{' '}
              {(selectedOrder.currency || 'USD') + ' $' + (maxRefundableCents / 100).toFixed(2)}
            </p>
            <table className="refund-items-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Unit Price</th>
                  <th>Eligible Qty</th>
                  <th>Refund Qty</th>
                </tr>
              </thead>
              <tbody>
                {(selectedOrder.items || []).map((item: any) => {
                  const eligible = Math.max(0, (item.quantity || 0) - (item.refundedQuantity || 0));
                  return (
                    <tr key={item.id}>
                      <td>{item.title}</td>
                      <td>
                        {(selectedOrder.currency || 'USD') +
                          ' $' +
                          ((item.unitPriceCents || 0) / 100).toFixed(2)}
                      </td>
                      <td>{eligible}</td>
                      <td>
                        <input
                          type="number"
                          min={0}
                          max={eligible}
                          value={refundQtys[item.id] || 0}
                          onChange={(e: any) => {
                            const raw = parseInt(e.target.value, 10) || 0;
                            const clamped = raw < 0 ? 0 : raw > eligible ? eligible : raw;
                            const next = { ...refundQtys };
                            next[item.id] = clamped;
                            setRefundQtys(next);
                          }}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="refund-extras">
              <label>
                Shipping / Courtesy Adjustment ({selectedOrder.currency || 'USD'})
                <input
                  type="number"
                  step="0.01"
                  value={adjDollars}
                  onChange={(e: any) => setAdjDollars(e.target.value)}
                />
              </label>
              <label>
                Refund Reason
                <select value={refundReason} onChange={(e: any) => setRefundReason(e.target.value)}>
                  <option value="Damaged in transit">Damaged in transit</option>
                  <option value="Wrong item shipped">Wrong item shipped</option>
                  <option value="Customer changed mind">Customer changed mind</option>
                  <option value="Late delivery adjustment">Late delivery adjustment</option>
                  <option value="Inventory shortage">Inventory shortage</option>
                </select>
              </label>
            </div>
            <div className="refund-total-row">
              <strong>
                Requested Refund:{' '}
                {(selectedOrder.currency || 'USD') +
                  ' $' +
                  (requestedRefundCents / 100).toFixed(2)}
              </strong>
              {requestedRefundCents > maxRefundableCents ? (
                <span className="refund-error">Exceeds refundable order balance.</span>
              ) : null}
            </div>
            <div className="dialog-actions">
              <button type="button" onClick={() => setShowRefundModal(false)}>
                Cancel
              </button>
              <button
                type="submit"
                disabled={requestedRefundCents <= 0 || requestedRefundCents > maxRefundableCents}
              >
                Confirm Refund
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
