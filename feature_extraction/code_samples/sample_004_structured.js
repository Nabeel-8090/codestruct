const DEFAULT_OPTIONS = {
  allowSplitFulfillment: true,
  maxWarehousesPerLine: 4,
  priorityMode: 'proximity',
  commitReservations: true,
};

function normalizeNonNegativeInt(value) {
  const num = Math.floor(Number(value) || 0);
  return num > 0 ? num : 0;
}

function roundToPackSize(quantity, packSize = 1, minOrderQty = 1) {
  const effectivePack = Math.max(1, normalizeNonNegativeInt(packSize));
  const bounded = Math.max(normalizeNonNegativeInt(quantity), normalizeNonNegativeInt(minOrderQty));
  return Math.ceil(bounded / effectivePack) * effectivePack;
}

export class WarehouseInventoryRegistry {
  constructor(warehouses = []) {
    this.warehouses = new Map();
    for (const wh of warehouses) {
      this.registerWarehouse(wh);
    }
  }

  registerWarehouse(warehouse) {
    if (!warehouse || !warehouse.id) {
      throw new Error('Warehouse record requires an id');
    }
    const stockMap = new Map();
    for (const [sku, entry] of Object.entries(warehouse.stock || {})) {
      stockMap.set(sku, {
        onHand: normalizeNonNegativeInt(entry.onHand),
        reserved: normalizeNonNegativeInt(entry.reserved),
        quarantined: normalizeNonNegativeInt(entry.quarantined),
      });
    }
    this.warehouses.set(warehouse.id, {
      id: warehouse.id,
      zone: warehouse.zone || 'DEFAULT',
      tier: Number(warehouse.tier) || 1,
      handlingCostPerUnit: Number(warehouse.handlingCostPerUnit) || 1.0,
      active: warehouse.active !== false,
      stock: stockMap,
    });
  }

  getAvailableUnits(warehouseId, sku) {
    const wh = this.warehouses.get(warehouseId);
    if (!wh || !wh.active) return 0;
    const record = wh.stock.get(sku);
    if (!record) return 0;
    return Math.max(0, record.onHand - record.reserved - record.quarantined);
  }

  reserveUnits(warehouseId, sku, quantity) {
    const amount = normalizeNonNegativeInt(quantity);
    if (amount === 0) return false;
    const available = this.getAvailableUnits(warehouseId, sku);
    if (available < amount) return false;

    const record = this.warehouses.get(warehouseId).stock.get(sku);
    record.reserved += amount;
    return true;
  }

  releaseUnits(warehouseId, sku, quantity) {
    const wh = this.warehouses.get(warehouseId);
    const record = wh?.stock.get(sku);
    if (!record) return;
    const amount = normalizeNonNegativeInt(quantity);
    record.reserved = Math.max(0, record.reserved - amount);
  }

  getTotalAvailableForSku(sku) {
    let total = 0;
    for (const whId of this.warehouses.keys()) {
      total += this.getAvailableUnits(whId, sku);
    }
    return total;
  }

  listActiveWarehouses() {
    return Array.from(this.warehouses.values()).filter((wh) => wh.active);
  }
}

function scoreWarehouseCandidate(warehouse, sku, destinationZone, priorityMode, registry) {
  const available = registry.getAvailableUnits(warehouse.id, sku);
  const sameZonePenalty = warehouse.zone === destinationZone ? 0 : 100;

  if (priorityMode === 'cost') {
    return warehouse.handlingCostPerUnit * 10 + sameZonePenalty - Math.min(available, 50) * 0.1;
  }
  if (priorityMode === 'consolidation') {
    return -available * 10 + sameZonePenalty + warehouse.tier;
  }
  return sameZonePenalty + warehouse.tier * 10 - Math.min(available, 100) * 0.05;
}

function rankWarehousesForLine(registry, sku, destinationZone, priorityMode) {
  const candidates = registry
    .listActiveWarehouses()
    .filter((wh) => registry.getAvailableUnits(wh.id, sku) > 0);

  return candidates.sort((a, b) => {
    const scoreA = scoreWarehouseCandidate(a, sku, destinationZone, priorityMode, registry);
    const scoreB = scoreWarehouseCandidate(b, sku, destinationZone, priorityMode, registry);
    return scoreA - scoreB;
  });
}

function allocateSingleLine(registry, line, destinationZone, options) {
  const requested = normalizeNonNegativeInt(line.quantity);
  if (requested === 0) {
    return { sku: line.sku, requested: 0, allocated: 0, backordered: 0, slices: [] };
  }

  const ranked = rankWarehousesForLine(registry, line.sku, destinationZone, options.priorityMode);
  if (!options.allowSplitFulfillment) {
    const singleSource = ranked.find((wh) => registry.getAvailableUnits(wh.id, line.sku) >= requested);
    if (!singleSource) {
      return { sku: line.sku, requested, allocated: 0, backordered: requested, slices: [] };
    }
    if (options.commitReservations) {
      registry.reserveUnits(singleSource.id, line.sku, requested);
    }
    return {
      sku: line.sku,
      requested,
      allocated: requested,
      backordered: 0,
      slices: [{ warehouseId: singleSource.id, zone: singleSource.zone, quantity: requested }],
    };
  }

  let remaining = requested;
  const slices = [];
  const limit = Math.max(1, options.maxWarehousesPerLine);

  for (const wh of ranked.slice(0, limit)) {
    if (remaining <= 0) break;
    const available = registry.getAvailableUnits(wh.id, line.sku);
    if (available <= 0) continue;

    const take = Math.min(remaining, available);
    if (options.commitReservations) {
      registry.reserveUnits(wh.id, line.sku, take);
    }
    slices.push({ warehouseId: wh.id, zone: wh.zone, quantity: take });
    remaining -= take;
  }

  return {
    sku: line.sku,
    requested,
    allocated: requested - remaining,
    backordered: remaining,
    slices,
  };
}

function groupShipmentsByWarehouse(lineAllocations) {
  const shipmentMap = new Map();

  for (const line of lineAllocations) {
    for (const slice of line.slices) {
      if (!shipmentMap.has(slice.warehouseId)) {
        shipmentMap.set(slice.warehouseId, {
          warehouseId: slice.warehouseId,
          zone: slice.zone,
          items: [],
          totalUnits: 0,
        });
      }
      const shipment = shipmentMap.get(slice.warehouseId);
      shipment.items.push({ sku: line.sku, quantity: slice.quantity });
      shipment.totalUnits += slice.quantity;
    }
  }

  return Array.from(shipmentMap.values());
}

function evaluateSkuThreshold(registry, sku, policy = {}) {
  const available = registry.getTotalAvailableForSku(sku);
  const safetyStock = normalizeNonNegativeInt(policy.safetyStock ?? 10);
  const reorderPoint = Math.max(safetyStock, normalizeNonNegativeInt(policy.reorderPoint ?? 25));
  const targetStock = Math.max(reorderPoint, normalizeNonNegativeInt(policy.targetStock ?? 100));

  let severity = 'normal';
  if (available === 0) {
    severity = 'stockout';
  } else if (available < safetyStock) {
    severity = 'critical';
  } else if (available <= reorderPoint) {
    severity = 'warning';
  }

  const needsReorder = severity !== 'normal';
  const suggestedOrderQty = needsReorder
    ? roundToPackSize(targetStock - available, policy.packSize, policy.minOrderQty)
    : 0;

  return {
    sku,
    available,
    safetyStock,
    reorderPoint,
    severity,
    needsReorder,
    suggestedOrderQty,
    supplierId: policy.supplierId || null,
    leadTimeDays: Number(policy.leadTimeDays) || 7,
  };
}

function buildBackorderSummary(orderId, lineAllocations) {
  const backorderItems = lineAllocations
    .filter((line) => line.backordered > 0)
    .map((line) => ({
      sku: line.sku,
      backorderedQty: line.backordered,
      requestedQty: line.requested,
    }));

  if (backorderItems.length === 0) {
    return null;
  }

  return {
    backorderId: `${orderId}-BO`,
    status: 'pending_restock',
    items: backorderItems,
    totalBackorderedUnits: backorderItems.reduce((sum, item) => sum + item.backorderedQty, 0),
  };
}

function validateFulfillmentInput(order, warehouses) {
  if (!order || !order.orderId) {
    throw new Error('Order object must include an orderId');
  }
  if (!Array.isArray(order.items) || order.items.length === 0) {
    throw new Error('Order must contain at least one item');
  }
  if (!Array.isArray(warehouses) || warehouses.length === 0) {
    throw new Error('At least one warehouse is required');
  }
}

export function planOrderFulfillment(order, warehouses, skuCatalog = {}, userOptions = {}) {
  validateFulfillmentInput(order, warehouses);
  const options = { ...DEFAULT_OPTIONS, ...userOptions };
  const registry = new WarehouseInventoryRegistry(warehouses);
  const destinationZone = order.destinationZone || 'DEFAULT';

  const lineAllocations = order.items.map((item) =>
    allocateSingleLine(registry, item, destinationZone, options),
  );

  const shipments = groupShipmentsByWarehouse(lineAllocations);
  const backorder = buildBackorderSummary(order.orderId, lineAllocations);

  const affectedSkus = Array.from(new Set(order.items.map((item) => item.sku)));
  const thresholdReports = affectedSkus.map((sku) =>
    evaluateSkuThreshold(registry, sku, skuCatalog[sku]),
  );
  const alerts = thresholdReports.filter((report) => report.severity !== 'normal');
  const reorderSuggestions = thresholdReports.filter((report) => report.needsReorder);

  const totalRequested = lineAllocations.reduce((sum, l) => sum + l.requested, 0);
  const totalAllocated = lineAllocations.reduce((sum, l) => sum + l.allocated, 0);

  return {
    orderId: order.orderId,
    status: backorder ? (totalAllocated > 0 ? 'partial_split' : 'backordered') : 'allocated',
    totalRequested,
    totalAllocated,
    totalBackordered: totalRequested - totalAllocated,
    lineAllocations,
    shipments,
    backorder,
    alerts,
    reorderSuggestions,
  };
}
