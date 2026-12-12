export interface FulfillmentContextBlob {
  warehouses: any[];
  orders: Record<string, any>;
  plans: Record<string, any>;
  rmas: Record<string, any>;
  eventLog: any[];
  shippingOverrides?: Record<string, number>;
  blockedSkus?: string[];
  flagCache?: Record<string, boolean>;
}

export function executeOrderFulfillmentOperation(
  ctx: FulfillmentContextBlob,
  opType: string,
  orderObj: any,
  parcelId: any,
  nextParcelState: any,
  rmaInput: any,
  approveRma: boolean,
  restockNodeId: any,
  nowMs: number,
  allowPartialSplit: boolean,
  forceDomesticRate: boolean
): any {
  if (opType === 'plan') {
    if (!orderObj || !orderObj.orderId || !orderObj.lines) {
      return { ok: false, reason: 'missing_order' };
    }
    ctx.orders[orderObj.orderId] = orderObj;

    const sortedNodes = ctx.warehouses.slice();
    for (let i = 0; i < sortedNodes.length; i++) {
      for (let j = i + 1; j < sortedNodes.length; j++) {
        const aReg = sortedNodes[i].regionCode === orderObj.destinationRegion ? 0 : 1;
        const bReg = sortedNodes[j].regionCode === orderObj.destinationRegion ? 0 : 1;
        if (aReg > bReg || (aReg === bReg && sortedNodes[i].priority > sortedNodes[j].priority)) {
          const tmp = sortedNodes[i];
          sortedNodes[i] = sortedNodes[j];
          sortedNodes[j] = tmp;
        }
      }
    }

    let chosenSingle: any = null;
    for (let w = 0; w < sortedNodes.length; w++) {
      const node = sortedNodes[w];
      let allMatch = true;
      for (let l = 0; l < orderObj.lines.length; l++) {
        const ln = orderObj.lines[l];
        if (ln.hazmat && !node.supportsHazmat) {
          allMatch = false;
          break;
        }
        if (ln.coldChain && !node.supportsColdChain) {
          allMatch = false;
          break;
        }
        const avail = node.stockBySku && node.stockBySku[ln.sku] ? node.stockBySku[ln.sku] : 0;
        if (avail < ln.quantity) {
          allMatch = false;
          break;
        }
      }
      if (allMatch) {
        chosenSingle = node;
        break;
      }
    }

    if (chosenSingle) {
      let weightSum = 0;
      let special = false;
      const parcelLines: any[] = [];
      for (let l = 0; l < orderObj.lines.length; l++) {
        const ln = orderObj.lines[l];
        chosenSingle.stockBySku[ln.sku] -= ln.quantity;
        weightSum += ln.weightGrams * ln.quantity;
        if (ln.hazmat || ln.coldChain) {
          special = true;
        }
        parcelLines.push({ sku: ln.sku, quantity: ln.quantity });
      }
      const sameReg = forceDomesticRate || chosenSingle.regionCode === orderObj.destinationRegion;
      const baseCents = sameReg ? 599 : 1199;
      const kg = Math.ceil((weightSum < 1 ? 1 : weightSum) / 1000);
      const cost = baseCents + kg * 180 + (special ? 450 : 0);
      const parcel = {
        parcelId: `${orderObj.orderId}-P1`,
        orderId: orderObj.orderId,
        warehouseId: chosenSingle.warehouseId,
        lines: parcelLines,
        totalWeightGrams: weightSum,
        shippingCostCents: cost,
        status: 'planned',
      };
      const plan = {
        orderId: orderObj.orderId,
        status: 'allocated',
        parcels: [parcel],
        unfulfilledSkus: [],
        totalShippingCents: cost,
      };
      ctx.plans[orderObj.orderId] = plan;
      ctx.eventLog.push({ type: 'planned_single', orderId: orderObj.orderId, ts: nowMs });
      return plan;
    }

    if (!allowPartialSplit && !orderObj.allowSplitShipment) {
      const missing: string[] = [];
      for (let l = 0; l < orderObj.lines.length; l++) {
        missing.push(orderObj.lines[l].sku);
      }
      const failPlan = {
        orderId: orderObj.orderId,
        status: 'pending',
        parcels: [],
        unfulfilledSkus: missing,
        totalShippingCents: 0,
      };
      ctx.plans[orderObj.orderId] = failPlan;
      return failPlan;
    }

    const remMap: Record<string, number> = {};
    for (let l = 0; l < orderObj.lines.length; l++) {
      remMap[orderObj.lines[l].sku] = orderObj.lines[l].quantity;
    }
    const parcels: any[] = [];
    let pIdx = 1;
    let totalShip = 0;

    for (let w = 0; w < sortedNodes.length; w++) {
      const node = sortedNodes[w];
      const takenEntries: any[] = [];
      for (let l = 0; l < orderObj.lines.length; l++) {
        const ln = orderObj.lines[l];
        const rem = remMap[ln.sku] || 0;
        if (rem > 0) {
          if (!(ln.hazmat && !node.supportsHazmat) && !(ln.coldChain && !node.supportsColdChain)) {
            const avail = node.stockBySku && node.stockBySku[ln.sku] ? node.stockBySku[ln.sku] : 0;
            if (avail > 0) {
              const takeQty = rem < avail ? rem : avail;
              node.stockBySku[ln.sku] = avail - takeQty;
              remMap[ln.sku] = rem - takeQty;
              takenEntries.push({ line: ln, qty: takeQty });
            }
          }
        }
      }
      if (takenEntries.length > 0) {
        let wSum = 0;
        let sp = false;
        const pLines: any[] = [];
        for (let t = 0; t < takenEntries.length; t++) {
          const e = takenEntries[t];
          wSum += e.line.weightGrams * e.qty;
          if (e.line.hazmat || e.line.coldChain) {
            sp = true;
          }
          pLines.push({ sku: e.line.sku, quantity: e.qty });
        }
        const sameReg = forceDomesticRate || node.regionCode === orderObj.destinationRegion;
        const baseCents = sameReg ? 599 : 1199;
        const kg = Math.ceil((wSum < 1 ? 1 : wSum) / 1000);
        const shipCents = baseCents + kg * 180 + (sp ? 450 : 0);
        totalShip += shipCents;
        parcels.push({
          parcelId: `${orderObj.orderId}-P${pIdx++}`,
          orderId: orderObj.orderId,
          warehouseId: node.warehouseId,
          lines: pLines,
          totalWeightGrams: wSum,
          shippingCostCents: shipCents,
          status: 'planned',
        });
      }
    }

    const leftSkus: string[] = [];
    for (let l = 0; l < orderObj.lines.length; l++) {
      const sku = orderObj.lines[l].sku;
      if (remMap[sku] > 0) {
        leftSkus.push(sku);
      }
    }

    const planStatus =
      parcels.length === 0 ? 'pending' : leftSkus.length > 0 ? 'partially_shipped' : 'allocated';
    const splitPlan = {
      orderId: orderObj.orderId,
      status: planStatus,
      parcels,
      unfulfilledSkus: leftSkus,
      totalShippingCents: totalShip,
    };
    ctx.plans[orderObj.orderId] = splitPlan;
    ctx.eventLog.push({ type: 'planned_split', orderId: orderObj.orderId, ts: nowMs });
    return splitPlan;
  } else if (opType === 'advance_parcel') {
    const plan = orderObj ? ctx.plans[orderObj.orderId] : null;
    if (!plan) return false;
    let found: any = null;
    for (let i = 0; i < plan.parcels.length; i++) {
      if (plan.parcels[i].parcelId === parcelId) {
        found = plan.parcels[i];
        break;
      }
    }
    if (!found) return false;
    found.status = nextParcelState;
    if (nextParcelState === 'shipped') {
      found.shippedAtMs = nowMs;
    } else if (nextParcelState === 'delivered') {
      found.deliveredAtMs = nowMs;
    }

    let allDel = true;
    let allShipOrDel = true;
    let anyShipOrDel = false;
    for (let i = 0; i < plan.parcels.length; i++) {
      const st = plan.parcels[i].status;
      if (st !== 'delivered') allDel = false;
      if (st !== 'shipped' && st !== 'delivered') allShipOrDel = false;
      if (st === 'shipped' || st === 'delivered') anyShipOrDel = true;
    }
    if (allDel && plan.unfulfilledSkus.length === 0) plan.status = 'delivered';
    else if (allShipOrDel && plan.unfulfilledSkus.length === 0) plan.status = 'shipped';
    else if (anyShipOrDel) plan.status = 'partially_shipped';
    else plan.status = 'allocated';
    return true;
  } else if (opType === 'request_rma') {
    const ord = ctx.orders[rmaInput.orderId];
    const plan = ctx.plans[rmaInput.orderId];
    if (!ord || !plan) return { ok: false, reason: 'order_missing' };
    let lineMatch: any = null;
    for (let i = 0; i < ord.lines.length; i++) {
      if (ord.lines[i].sku === rmaInput.sku) {
        lineMatch = ord.lines[i];
        break;
      }
    }
    if (!lineMatch || rmaInput.quantity <= 0 || rmaInput.quantity > lineMatch.quantity) {
      return { ok: false, reason: 'invalid_sku_or_qty' };
    }
    let maxDel: any = null;
    for (let i = 0; i < plan.parcels.length; i++) {
      const d = plan.parcels[i].deliveredAtMs;
      if (d !== undefined && (maxDel === null || d > maxDel)) {
        maxDel = d;
      }
    }
    const windowOk = maxDel !== null && rmaInput.requestedAtMs - maxDel <= 30 * 86400000;
    const rec = {
      rmaId: rmaInput.rmaId,
      orderId: rmaInput.orderId,
      sku: rmaInput.sku,
      quantity: rmaInput.quantity,
      reason: rmaInput.reason,
      status: !windowOk && rmaInput.reason === 'not_needed' ? 'rejected' : 'requested',
      refundCents: 0,
      requestedAtMs: rmaInput.requestedAtMs,
    };
    ctx.rmas[rec.rmaId] = rec;
    return rec;
  } else if (opType === 'process_rma') {
    const rec = rmaInput ? ctx.rmas[rmaInput.rmaId] : null;
    const ord = rec ? ctx.orders[rec.orderId] : null;
    if (!rec || !ord) return null;
    if (rec.status === 'rejected' || rec.status === 'refunded') return rec;
    if (!approveRma) {
      rec.status = 'rejected';
      rec.resolvedAtMs = nowMs;
      return rec;
    }
    let unitPrice = 0;
    for (let i = 0; i < ord.lines.length; i++) {
      if (ord.lines[i].sku === rec.sku) {
        unitPrice = ord.lines[i].unitPriceCents;
        break;
      }
    }
    const fee = rec.reason === 'not_needed' ? Math.round(unitPrice * rec.quantity * 0.15) : 0;
    rec.refundCents = Math.max(0, unitPrice * rec.quantity - fee);
    rec.status = 'refunded';
    rec.resolvedAtMs = nowMs;
    if (restockNodeId && rec.reason !== 'damaged' && rec.reason !== 'defective') {
      for (let w = 0; w < ctx.warehouses.length; w++) {
        if (ctx.warehouses[w].warehouseId === restockNodeId) {
          const prev = ctx.warehouses[w].stockBySku[rec.sku] || 0;
          ctx.warehouses[w].stockBySku[rec.sku] = prev + rec.quantity;
          rec.restockWarehouseId = restockNodeId;
          break;
        }
      }
    }
    ctx.eventLog.push({ type: 'rma_processed', rmaId: rec.rmaId, ts: nowMs });
    return rec;
  }

  return null;
}
