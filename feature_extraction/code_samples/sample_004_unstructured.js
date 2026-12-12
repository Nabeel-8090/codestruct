export function processWarehouseOrderAndReorder(
  orderId,
  destinationZone,
  items,
  warehouses,
  skuCatalog,
  allowSplit,
  maxWhPerLine,
  priorityMode,
  commitReservations,
  strictZoneOnly,
  autoGeneratePo,
  defaultSafety,
  defaultReorderPt
) {
  if (!orderId || !items || items.length === 0 || !warehouses || warehouses.length === 0) {
    throw new Error('Invalid fulfillment parameters provided');
  }

  const dest = destinationZone || 'DEFAULT';
  const splitEnabled = allowSplit !== false;
  const maxWh = maxWhPerLine > 0 ? Math.floor(maxWhPerLine) : 4;
  const mode = priorityMode || 'proximity';
  const shouldCommit = commitReservations !== false;
  const safetyFallback = defaultSafety > 0 ? defaultSafety : 10;
  const reorderFallback = defaultReorderPt > 0 ? defaultReorderPt : 25;

  const clonedWh = [];
  for (let w = 0; w < warehouses.length; w++) {
    const src = warehouses[w];
    if (!src || !src.id) throw new Error('Warehouse record requires an id');
    const stockCopy = {};
    if (src.stock) {
      const keys = Object.keys(src.stock);
      for (let k = 0; k < keys.length; k++) {
        const skuKey = keys[k];
        const rec = src.stock[skuKey];
        stockCopy[skuKey] = {
          onHand: rec.onHand > 0 ? Math.floor(rec.onHand) : 0,
          reserved: rec.reserved > 0 ? Math.floor(rec.reserved) : 0,
          quarantined: rec.quarantined > 0 ? Math.floor(rec.quarantined) : 0,
        };
      }
    }
    clonedWh.push({
      id: src.id,
      zone: src.zone || 'DEFAULT',
      tier: Number(src.tier) || 1,
      handlingCostPerUnit: Number(src.handlingCostPerUnit) || 1.0,
      active: src.active !== false,
      stock: stockCopy,
    });
  }

  const lineAllocations = [];
  const shipmentBuckets = {};
  const backorderItems = [];
  let totalReq = 0;
  let totalAlloc = 0;

  for (let i = 0; i < items.length; i++) {
    const reqItem = items[i];
    const sku = reqItem.sku;
    const qty = reqItem.quantity > 0 ? Math.floor(Number(reqItem.quantity)) : 0;
    totalReq += qty;

    if (qty === 0) {
      lineAllocations.push({ sku, requested: 0, allocated: 0, backordered: 0, slices: [] });
      continue;
    }

    const candidates = [];
    for (let w = 0; w < clonedWh.length; w++) {
      const wh = clonedWh[w];
      if (!wh.active) continue;
      if (strictZoneOnly && wh.zone !== dest) continue;
      const rec = wh.stock[sku];
      if (!rec) continue;
      const avail = Math.max(0, rec.onHand - rec.reserved - rec.quarantined);
      if (avail > 0) {
        let score = 0;
        const zonePenalty = wh.zone === dest ? 0 : 100;
        if (mode === 'cost') {
          score = wh.handlingCostPerUnit * 10 + zonePenalty - Math.min(avail, 50) * 0.1;
        } else if (mode === 'consolidation') {
          score = -avail * 10 + zonePenalty + wh.tier;
        } else {
          score = zonePenalty + wh.tier * 10 - Math.min(avail, 100) * 0.05;
        }
        candidates.push({ wh, avail, score });
      }
    }

    for (let a = 0; a < candidates.length - 1; a++) {
      for (let b = a + 1; b < candidates.length; b++) {
        if (candidates[b].score < candidates[a].score) {
          const tmp = candidates[a];
          candidates[a] = candidates[b];
          candidates[b] = tmp;
        }
      }
    }

    const slices = [];
    let remaining = qty;

    if (!splitEnabled) {
      let chosen = null;
      for (let c = 0; c < candidates.length; c++) {
        if (candidates[c].avail >= qty) {
          chosen = candidates[c];
          break;
        }
      }
      if (chosen) {
        if (shouldCommit) {
          chosen.wh.stock[sku].reserved += qty;
        }
        slices.push({ warehouseId: chosen.wh.id, zone: chosen.wh.zone, quantity: qty });
        if (!shipmentBuckets[chosen.wh.id]) {
          shipmentBuckets[chosen.wh.id] = { warehouseId: chosen.wh.id, zone: chosen.wh.zone, items: [], totalUnits: 0 };
        }
        shipmentBuckets[chosen.wh.id].items.push({ sku, quantity: qty });
        shipmentBuckets[chosen.wh.id].totalUnits += qty;
        remaining = 0;
      }
    } else {
      const limit = Math.min(candidates.length, maxWh);
      for (let c = 0; c < limit; c++) {
        if (remaining <= 0) break;
        const cand = candidates[c];
        const currentRec = cand.wh.stock[sku];
        const availNow = Math.max(0, currentRec.onHand - currentRec.reserved - currentRec.quarantined);
        if (availNow <= 0) continue;
        const take = remaining < availNow ? remaining : availNow;
        if (shouldCommit) {
          currentRec.reserved += take;
        }
        slices.push({ warehouseId: cand.wh.id, zone: cand.wh.zone, quantity: take });
        if (!shipmentBuckets[cand.wh.id]) {
          shipmentBuckets[cand.wh.id] = { warehouseId: cand.wh.id, zone: cand.wh.zone, items: [], totalUnits: 0 };
        }
        shipmentBuckets[cand.wh.id].items.push({ sku, quantity: take });
        shipmentBuckets[cand.wh.id].totalUnits += take;
        remaining -= take;
      }
    }

    const allocatedForLine = qty - remaining;
    totalAlloc += allocatedForLine;
    if (remaining > 0) {
      backorderItems.push({ sku, backorderedQty: remaining, requestedQty: qty });
    }
    lineAllocations.push({
      sku,
      requested: qty,
      allocated: allocatedForLine,
      backordered: remaining,
      slices,
    });
  }

  const shipments = [];
  const bucketKeys = Object.keys(shipmentBuckets);
  for (let b = 0; b < bucketKeys.length; b++) {
    shipments.push(shipmentBuckets[bucketKeys[b]]);
  }

  const seenSkus = {};
  const alerts = [];
  const reorderSuggestions = [];

  for (let i = 0; i < items.length; i++) {
    const sku = items[i].sku;
    if (seenSkus[sku]) continue;
    seenSkus[sku] = true;

    let totalAvail = 0;
    for (let w = 0; w < clonedWh.length; w++) {
      const wh = clonedWh[w];
      if (!wh.active) continue;
      const rec = wh.stock[sku];
      if (rec) {
        totalAvail += Math.max(0, rec.onHand - rec.reserved - rec.quarantined);
      }
    }

    const policy = (skuCatalog && skuCatalog[sku]) ? skuCatalog[sku] : {};
    const safety = policy.safetyStock > 0 ? Math.floor(policy.safetyStock) : safetyFallback;
    let reorderPt = policy.reorderPoint > 0 ? Math.floor(policy.reorderPoint) : reorderFallback;
    if (reorderPt < safety) reorderPt = safety;
    let target = policy.targetStock > 0 ? Math.floor(policy.targetStock) : 100;
    if (target < reorderPt) target = reorderPt;

    let severity = 'normal';
    if (totalAvail === 0) {
      severity = 'stockout';
    } else if (totalAvail < safety) {
      severity = 'critical';
    } else if (totalAvail <= reorderPt) {
      severity = 'warning';
    }

    const needsReorder = severity !== 'normal';
    let orderQty = 0;
    if (needsReorder) {
      const rawNeed = target - totalAvail;
      const pack = policy.packSize > 0 ? Math.floor(policy.packSize) : 1;
      const moq = policy.minOrderQty > 0 ? Math.floor(policy.minOrderQty) : 1;
      const baseNeed = rawNeed > moq ? rawNeed : moq;
      orderQty = Math.ceil(baseNeed / pack) * pack;
    }

    const report = {
      sku,
      available: totalAvail,
      safetyStock: safety,
      reorderPoint: reorderPt,
      severity,
      needsReorder,
      suggestedOrderQty: orderQty,
      supplierId: policy.supplierId || null,
      leadTimeDays: Number(policy.leadTimeDays) || 7,
    };

    if (severity !== 'normal') {
      alerts.push(report);
    }
    if (needsReorder && autoGeneratePo !== false) {
      reorderSuggestions.push(report);
    }
  }

  let backorder = null;
  if (backorderItems.length > 0) {
    let boTotal = 0;
    for (let j = 0; j < backorderItems.length; j++) {
      boTotal += backorderItems[j].backorderedQty;
    }
    backorder = {
      backorderId: orderId + '-BO',
      status: 'pending_restock',
      items: backorderItems,
      totalBackorderedUnits: boTotal,
    };
  }

  let status = 'allocated';
  if (backorder) {
    status = totalAlloc > 0 ? 'partial_split' : 'backordered';
  }

  return {
    orderId,
    status,
    totalRequested: totalReq,
    totalAllocated: totalAlloc,
    totalBackordered: totalReq - totalAlloc,
    lineAllocations,
    shipments,
    backorder,
    alerts,
    reorderSuggestions,
  };
}
