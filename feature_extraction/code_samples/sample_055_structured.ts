export type RegionCode = 'NA_EAST' | 'NA_WEST' | 'EU_CENTRAL' | 'APAC_SINGAPORE';

export type LedgerEntryType =
  | 'RECEIPT'
  | 'RESERVATION'
  | 'RELEASE'
  | 'SHIPMENT'
  | 'TRANSFER_OUT'
  | 'TRANSFER_IN'
  | 'ADJUSTMENT';

export type TransferStatus = 'REQUESTED' | 'IN_TRANSIT' | 'RECEIVED' | 'CANCELLED';

export type ReorderUrgency = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'HEALTHY';

export interface Warehouse {
  readonly warehouseId: string;
  readonly region: RegionCode;
  readonly capacityUnits: number;
  readonly handlingCostPerUnitCents: number;
}

export interface SkuProfile {
  readonly sku: string;
  readonly unitCostCents: number;
  readonly supplierLeadTimeDays: number;
  readonly minOrderQuantity: number;
  readonly casePackSize: number;
  readonly targetServiceZScore: number;
}

export interface StockBalance {
  readonly warehouseId: string;
  readonly sku: string;
  readonly onHand: number;
  readonly reserved: number;
  readonly inTransitInbound: number;
}

export interface LedgerEntry {
  readonly entryId: string;
  readonly timestampEpoch: number;
  readonly warehouseId: string;
  readonly sku: string;
  readonly entryType: LedgerEntryType;
  readonly quantityDelta: number;
  readonly referenceId: string;
  readonly actorId: string;
}

export interface TransferLine {
  readonly sku: string;
  readonly quantity: number;
}

export interface TransferOrder {
  readonly transferId: string;
  readonly sourceWarehouseId: string;
  readonly destinationWarehouseId: string;
  readonly sourceRegion: RegionCode;
  readonly destinationRegion: RegionCode;
  readonly lines: readonly TransferLine[];
  readonly status: TransferStatus;
  readonly estimatedTransitDays: number;
  readonly estimatedCostCents: number;
  readonly createdAtEpoch: number;
  readonly updatedAtEpoch: number;
}

export interface DailyDemandPoint {
  readonly dayOffset: number;
  readonly unitsSold: number;
}

export interface ReorderRecommendation {
  readonly warehouseId: string;
  readonly region: RegionCode;
  readonly sku: string;
  readonly availableUnits: number;
  readonly inTransitInbound: number;
  readonly projectedDailyDemand: number;
  readonly safetyStockUnits: number;
  readonly reorderPointUnits: number;
  readonly daysOfSupply: number;
  readonly suggestedOrderQty: number;
  readonly urgency: ReorderUrgency;
}

export interface RebalanceSuggestion {
  readonly sku: string;
  readonly fromWarehouseId: string;
  readonly toWarehouseId: string;
  readonly quantity: number;
  readonly estimatedTransitDays: number;
  readonly estimatedTransferCostCents: number;
}

const REGION_TRANSIT_DAYS: Readonly<Record<RegionCode, Readonly<Record<RegionCode, number>>>> = {
  NA_EAST: { NA_EAST: 1, NA_WEST: 4, EU_CENTRAL: 7, APAC_SINGAPORE: 11 },
  NA_WEST: { NA_EAST: 4, NA_WEST: 1, EU_CENTRAL: 8, APAC_SINGAPORE: 9 },
  EU_CENTRAL: { NA_EAST: 7, NA_WEST: 8, EU_CENTRAL: 1, APAC_SINGAPORE: 10 },
  APAC_SINGAPORE: { NA_EAST: 11, NA_WEST: 9, EU_CENTRAL: 10, APAC_SINGAPORE: 1 },
};

const REGION_SHIPPING_RATE_CENTS: Readonly<Record<RegionCode, Readonly<Record<RegionCode, number>>>> = {
  NA_EAST: { NA_EAST: 45, NA_WEST: 110, EU_CENTRAL: 240, APAC_SINGAPORE: 310 },
  NA_WEST: { NA_EAST: 110, NA_WEST: 45, EU_CENTRAL: 260, APAC_SINGAPORE: 250 },
  EU_CENTRAL: { NA_EAST: 240, NA_WEST: 260, EU_CENTRAL: 50, APAC_SINGAPORE: 280 },
  APAC_SINGAPORE: { NA_EAST: 310, NA_WEST: 250, EU_CENTRAL: 280, APAC_SINGAPORE: 40 },
};

function balanceKey(warehouseId: string, sku: string): string {
  return `${warehouseId}::${sku}`;
}

export class StockLedger {
  private readonly warehouses = new Map<string, Warehouse>();
  private readonly balances = new Map<string, StockBalance>();
  private readonly entries: LedgerEntry[] = [];
  private sequence = 0;

  registerWarehouse(warehouse: Warehouse): void {
    this.warehouses.set(warehouse.warehouseId, warehouse);
  }

  getWarehouse(warehouseId: string): Warehouse {
    const wh = this.warehouses.get(warehouseId);
    if (!wh) {
      throw new Error(`Unknown warehouse: ${warehouseId}`);
    }
    return wh;
  }

  listWarehouses(): readonly Warehouse[] {
    return Array.from(this.warehouses.values());
  }

  getBalance(warehouseId: string, sku: string): StockBalance {
    this.getWarehouse(warehouseId);
    return (
      this.balances.get(balanceKey(warehouseId, sku)) ?? {
        warehouseId,
        sku,
        onHand: 0,
        reserved: 0,
        inTransitInbound: 0,
      }
    );
  }

  getAvailableUnits(warehouseId: string, sku: string): number {
    const balance = this.getBalance(warehouseId, sku);
    return Math.max(0, balance.onHand - balance.reserved);
  }

  recordReceipt(warehouseId: string, sku: string, quantity: number, referenceId: string, actorId: string, nowEpoch: number): StockBalance {
    this.assertPositiveInt(quantity, 'Receipt quantity');
    const current = this.getBalance(warehouseId, sku);
    const updated: StockBalance = {
      ...current,
      onHand: current.onHand + quantity,
    };
    this.saveAndAudit(updated, 'RECEIPT', quantity, referenceId, actorId, nowEpoch);
    return updated;
  }

  reserveStock(warehouseId: string, sku: string, quantity: number, referenceId: string, actorId: string, nowEpoch: number): StockBalance {
    this.assertPositiveInt(quantity, 'Reservation quantity');
    const current = this.getBalance(warehouseId, sku);
    const available = current.onHand - current.reserved;
    if (available < quantity) {
      throw new Error(`Insufficient available stock at ${warehouseId} for ${sku}`);
    }
    const updated: StockBalance = {
      ...current,
      reserved: current.reserved + quantity,
    };
    this.saveAndAudit(updated, 'RESERVATION', quantity, referenceId, actorId, nowEpoch);
    return updated;
  }

  releaseReservation(warehouseId: string, sku: string, quantity: number, referenceId: string, actorId: string, nowEpoch: number): StockBalance {
    this.assertPositiveInt(quantity, 'Release quantity');
    const current = this.getBalance(warehouseId, sku);
    if (current.reserved < quantity) {
      throw new Error(`Cannot release ${quantity} reserved units at ${warehouseId} for ${sku}`);
    }
    const updated: StockBalance = {
      ...current,
      reserved: current.reserved - quantity,
    };
    this.saveAndAudit(updated, 'RELEASE', -quantity, referenceId, actorId, nowEpoch);
    return updated;
  }

  shipReserved(warehouseId: string, sku: string, quantity: number, referenceId: string, actorId: string, nowEpoch: number): StockBalance {
    this.assertPositiveInt(quantity, 'Shipment quantity');
    const current = this.getBalance(warehouseId, sku);
    if (current.reserved < quantity || current.onHand < quantity) {
      throw new Error(`Insufficient reserved stock to ship ${sku} from ${warehouseId}`);
    }
    const updated: StockBalance = {
      ...current,
      onHand: current.onHand - quantity,
      reserved: current.reserved - quantity,
    };
    this.saveAndAudit(updated, 'SHIPMENT', -quantity, referenceId, actorId, nowEpoch);
    return updated;
  }

  markInboundTransit(warehouseId: string, sku: string, quantityDelta: number): StockBalance {
    const current = this.getBalance(warehouseId, sku);
    const nextTransit = current.inTransitInbound + quantityDelta;
    if (nextTransit < 0) {
      throw new Error(`Negative inbound transit for ${sku} at ${warehouseId}`);
    }
    const updated: StockBalance = { ...current, inTransitInbound: nextTransit };
    this.balances.set(balanceKey(warehouseId, sku), updated);
    return updated;
  }

  dispatchTransferOut(warehouseId: string, sku: string, quantity: number, transferId: string, actorId: string, nowEpoch: number): StockBalance {
    this.assertPositiveInt(quantity, 'Transfer out quantity');
    const current = this.getBalance(warehouseId, sku);
    if (current.reserved < quantity || current.onHand < quantity) {
      throw new Error(`Reserved stock missing for transfer ${transferId}`);
    }
    const updated: StockBalance = {
      ...current,
      onHand: current.onHand - quantity,
      reserved: current.reserved - quantity,
    };
    this.saveAndAudit(updated, 'TRANSFER_OUT', -quantity, transferId, actorId, nowEpoch);
    return updated;
  }

  receiveTransferIn(warehouseId: string, sku: string, quantity: number, transferId: string, actorId: string, nowEpoch: number): StockBalance {
    this.assertPositiveInt(quantity, 'Transfer in quantity');
    const current = this.getBalance(warehouseId, sku);
    const updated: StockBalance = {
      ...current,
      onHand: current.onHand + quantity,
      inTransitInbound: Math.max(0, current.inTransitInbound - quantity),
    };
    this.saveAndAudit(updated, 'TRANSFER_IN', quantity, transferId, actorId, nowEpoch);
    return updated;
  }

  getAuditTrail(sku?: string, warehouseId?: string): readonly LedgerEntry[] {
    return this.entries.filter((entry) => {
      if (sku && entry.sku !== sku) {
        return false;
      }
      if (warehouseId && entry.warehouseId !== warehouseId) {
        return false;
      }
      return true;
    });
  }

  private saveAndAudit(
    updated: StockBalance,
    entryType: LedgerEntryType,
    quantityDelta: number,
    referenceId: string,
    actorId: string,
    nowEpoch: number
  ): void {
    this.balances.set(balanceKey(updated.warehouseId, updated.sku), updated);
    this.sequence += 1;
    this.entries.push({
      entryId: `LED-${this.sequence}`,
      timestampEpoch: nowEpoch,
      warehouseId: updated.warehouseId,
      sku: updated.sku,
      entryType,
      quantityDelta,
      referenceId,
      actorId,
    });
  }

  private assertPositiveInt(quantity: number, label: string): void {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error(`${label} must be a positive integer`);
    }
  }
}

export class TransferOrderCoordinator {
  private readonly orders = new Map<string, TransferOrder>();
  private orderCounter = 0;

  constructor(private readonly ledger: StockLedger) {}

  estimateTransitDays(source: RegionCode, destination: RegionCode): number {
    return REGION_TRANSIT_DAYS[source][destination];
  }

  estimateTransferCostCents(
    sourceWarehouse: Warehouse,
    destWarehouse: Warehouse,
    lines: readonly TransferLine[]
  ): number {
    const totalUnits = lines.reduce((sum, line) => sum + line.quantity, 0);
    const ratePerUnit = REGION_SHIPPING_RATE_CENTS[sourceWarehouse.region][destWarehouse.region];
    const handling = sourceWarehouse.handlingCostPerUnitCents + destWarehouse.handlingCostPerUnitCents;
    return totalUnits * (ratePerUnit + handling);
  }

  createTransferOrder(
    sourceWarehouseId: string,
    destinationWarehouseId: string,
    lines: readonly TransferLine[],
    actorId: string,
    nowEpoch: number
  ): TransferOrder {
    if (sourceWarehouseId === destinationWarehouseId) {
      throw new Error('Source and destination warehouses must differ');
    }
    if (lines.length === 0) {
      throw new Error('Transfer order requires at least one line');
    }

    const sourceWh = this.ledger.getWarehouse(sourceWarehouseId);
    const destWh = this.ledger.getWarehouse(destinationWarehouseId);

    for (const line of lines) {
      const available = this.ledger.getAvailableUnits(sourceWarehouseId, line.sku);
      if (available < line.quantity) {
        throw new Error(`Insufficient stock for ${line.sku} in ${sourceWarehouseId}`);
      }
    }

    this.orderCounter += 1;
    const transferId = `TRF-${this.orderCounter}`;

    for (const line of lines) {
      this.ledger.reserveStock(sourceWarehouseId, line.sku, line.quantity, transferId, actorId, nowEpoch);
      this.ledger.markInboundTransit(destinationWarehouseId, line.sku, line.quantity);
    }

    const order: TransferOrder = {
      transferId,
      sourceWarehouseId,
      destinationWarehouseId,
      sourceRegion: sourceWh.region,
      destinationRegion: destWh.region,
      lines: [...lines],
      status: 'REQUESTED',
      estimatedTransitDays: this.estimateTransitDays(sourceWh.region, destWh.region),
      estimatedCostCents: this.estimateTransferCostCents(sourceWh, destWh, lines),
      createdAtEpoch: nowEpoch,
      updatedAtEpoch: nowEpoch,
    };

    this.orders.set(transferId, order);
    return order;
  }

  dispatchTransferOrder(transferId: string, actorId: string, nowEpoch: number): TransferOrder {
    const existing = this.requireOrder(transferId);
    if (existing.status !== 'REQUESTED') {
      throw new Error(`Transfer ${transferId} cannot be dispatched from status ${existing.status}`);
    }
    for (const line of existing.lines) {
      this.ledger.dispatchTransferOut(existing.sourceWarehouseId, line.sku, line.quantity, transferId, actorId, nowEpoch);
    }
    const updated: TransferOrder = { ...existing, status: 'IN_TRANSIT', updatedAtEpoch: nowEpoch };
    this.orders.set(transferId, updated);
    return updated;
  }

  receiveTransferOrder(transferId: string, actorId: string, nowEpoch: number): TransferOrder {
    const existing = this.requireOrder(transferId);
    if (existing.status !== 'IN_TRANSIT') {
      throw new Error(`Transfer ${transferId} cannot be received from status ${existing.status}`);
    }
    for (const line of existing.lines) {
      this.ledger.receiveTransferIn(existing.destinationWarehouseId, line.sku, line.quantity, transferId, actorId, nowEpoch);
    }
    const updated: TransferOrder = { ...existing, status: 'RECEIVED', updatedAtEpoch: nowEpoch };
    this.orders.set(transferId, updated);
    return updated;
  }

  cancelTransferOrder(transferId: string, actorId: string, nowEpoch: number): TransferOrder {
    const existing = this.requireOrder(transferId);
    if (existing.status !== 'REQUESTED') {
      throw new Error(`Transfer ${transferId} cannot be cancelled in status ${existing.status}`);
    }
    for (const line of existing.lines) {
      this.ledger.releaseReservation(existing.sourceWarehouseId, line.sku, line.quantity, transferId, actorId, nowEpoch);
      this.ledger.markInboundTransit(existing.destinationWarehouseId, line.sku, -line.quantity);
    }
    const updated: TransferOrder = { ...existing, status: 'CANCELLED', updatedAtEpoch: nowEpoch };
    this.orders.set(transferId, updated);
    return updated;
  }

  listOrdersByStatus(status?: TransferStatus): readonly TransferOrder[] {
    const all = Array.from(this.orders.values());
    return status ? all.filter((order) => order.status === status) : all;
  }

  private requireOrder(transferId: string): TransferOrder {
    const order = this.orders.get(transferId);
    if (!order) {
      throw new Error(`Unknown transfer order: ${transferId}`);
    }
    return order;
  }
}

export function computeWeightedDailyDemand(history: readonly DailyDemandPoint[]): number {
  if (history.length === 0) {
    return 0;
  }
  const sorted = [...history].sort((a, b) => a.dayOffset - b.dayOffset);
  let weightedSum = 0;
  let totalWeight = 0;
  for (let idx = 0; idx < sorted.length; idx += 1) {
    const weight = idx + 1;
    weightedSum += Math.max(0, sorted[idx].unitsSold) * weight;
    totalWeight += weight;
  }
  return totalWeight > 0 ? weightedSum / totalWeight : 0;
}

export function computeDemandStdDev(history: readonly DailyDemandPoint[]): number {
  if (history.length < 2) {
    return 0;
  }
  const values = history.map((pt) => Math.max(0, pt.unitsSold));
  const mean = values.reduce((acc, val) => acc + val, 0) / values.length;
  const variance = values.reduce((acc, val) => acc + (val - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

function roundToCasePack(rawUnits: number, minOrderQty: number, casePackSize: number): number {
  if (rawUnits <= 0) {
    return 0;
  }
  const bounded = Math.max(rawUnits, minOrderQty);
  const pack = Math.max(1, casePackSize);
  return Math.ceil(bounded / pack) * pack;
}

function classifyUrgency(daysOfSupply: number, leadTimeDays: number): ReorderUrgency {
  if (daysOfSupply <= leadTimeDays * 0.5) {
    return 'CRITICAL';
  }
  if (daysOfSupply <= leadTimeDays) {
    return 'HIGH';
  }
  if (daysOfSupply <= leadTimeDays * 1.5) {
    return 'MODERATE';
  }
  return 'HEALTHY';
}

export class ReorderForecastingService {
  constructor(
    private readonly ledger: StockLedger,
    private readonly transferCoordinator: TransferOrderCoordinator
  ) {}

  forecastWarehouseSku(
    warehouse: Warehouse,
    profile: SkuProfile,
    demandHistory: readonly DailyDemandPoint[],
    horizonDays = 30
  ): ReorderRecommendation {
    const balance = this.ledger.getBalance(warehouse.warehouseId, profile.sku);
    const availableUnits = Math.max(0, balance.onHand - balance.reserved);
    const effectiveInventory = availableUnits + balance.inTransitInbound;

    const projectedDailyDemand = computeWeightedDailyDemand(demandHistory);
    const stdDev = computeDemandStdDev(demandHistory);
    const safetyStockUnits = Math.ceil(
      profile.targetServiceZScore * stdDev * Math.sqrt(Math.max(1, profile.supplierLeadTimeDays))
    );
    const leadTimeDemand = Math.ceil(projectedDailyDemand * profile.supplierLeadTimeDays);
    const reorderPointUnits = leadTimeDemand + safetyStockUnits;

    const daysOfSupply =
      projectedDailyDemand > 0 ? Number((effectiveInventory / projectedDailyDemand).toFixed(1)) : 999;

    const targetInventory = Math.ceil(projectedDailyDemand * (profile.supplierLeadTimeDays + horizonDays)) + safetyStockUnits;
    const deficit = effectiveInventory <= reorderPointUnits ? Math.max(0, targetInventory - effectiveInventory) : 0;
    const suggestedOrderQty = roundToCasePack(deficit, profile.minOrderQuantity, profile.casePackSize);

    return {
      warehouseId: warehouse.warehouseId,
      region: warehouse.region,
      sku: profile.sku,
      availableUnits,
      inTransitInbound: balance.inTransitInbound,
      projectedDailyDemand: Number(projectedDailyDemand.toFixed(2)),
      safetyStockUnits,
      reorderPointUnits,
      daysOfSupply,
      suggestedOrderQty,
      urgency: classifyUrgency(daysOfSupply, profile.supplierLeadTimeDays),
    };
  }

  planRebalancing(
    profiles: readonly SkuProfile[],
    demandByWarehouseSku: Readonly<Record<string, readonly DailyDemandPoint[]>>
  ): {
    recommendations: readonly ReorderRecommendation[];
    rebalanceSuggestions: readonly RebalanceSuggestion[];
  } {
    const warehouses = this.ledger.listWarehouses();
    const recommendations: ReorderRecommendation[] = [];
    const rebalanceSuggestions: RebalanceSuggestion[] = [];

    for (const profile of profiles) {
      const skuRecs = warehouses.map((wh) => {
        const key = balanceKey(wh.warehouseId, profile.sku);
        const history = demandByWarehouseSku[key] ?? [];
        return this.forecastWarehouseSku(wh, profile, history);
      });
      recommendations.push(...skuRecs);
      rebalanceSuggestions.push(...this.matchSurplusAndDeficit(profile, warehouses, skuRecs));
    }

    return { recommendations, rebalanceSuggestions };
  }

  private matchSurplusAndDeficit(
    profile: SkuProfile,
    warehouses: readonly Warehouse[],
    skuRecs: readonly ReorderRecommendation[]
  ): RebalanceSuggestion[] {
    const whById = new Map(warehouses.map((wh) => [wh.warehouseId, wh]));
    const surplusPool = skuRecs
      .filter((rec) => rec.urgency === 'HEALTHY' && rec.availableUnits > rec.reorderPointUnits * 1.5)
      .map((rec) => ({
        warehouseId: rec.warehouseId,
        region: rec.region,
        excess: Math.floor(rec.availableUnits - rec.reorderPointUnits * 1.3),
      }))
      .filter((entry) => entry.excess > 0);

    const needy = skuRecs
      .filter((rec) => rec.urgency === 'CRITICAL' || rec.urgency === 'HIGH')
      .sort((a, b) => a.daysOfSupply - b.daysOfSupply);

    const suggestions: RebalanceSuggestion[] = [];

    for (const target of needy) {
      let needed = Math.max(0, target.reorderPointUnits - (target.availableUnits + target.inTransitInbound));
      if (needed <= 0) {
        continue;
      }

      surplusPool.sort(
        (a, b) =>
          this.transferCoordinator.estimateTransitDays(a.region, target.region) -
          this.transferCoordinator.estimateTransitDays(b.region, target.region)
      );

      for (const donor of surplusPool) {
        if (needed <= 0 || donor.excess <= 0 || donor.warehouseId === target.warehouseId) {
          continue;
        }
        const transitDays = this.transferCoordinator.estimateTransitDays(donor.region, target.region);
        if (transitDays >= profile.supplierLeadTimeDays) {
          continue;
        }
        const transferQty = Math.min(needed, donor.excess);
        const srcWh = whById.get(donor.warehouseId);
        const dstWh = whById.get(target.warehouseId);
        if (!srcWh || !dstWh) {
          continue;
        }
        const costCents = this.transferCoordinator.estimateTransferCostCents(srcWh, dstWh, [
          { sku: profile.sku, quantity: transferQty },
        ]);
        donor.excess -= transferQty;
        needed -= transferQty;
        suggestions.push({
          sku: profile.sku,
          fromWarehouseId: donor.warehouseId,
          toWarehouseId: target.warehouseId,
          quantity: transferQty,
          estimatedTransitDays: transitDays,
          estimatedTransferCostCents: costCents,
        });
      }
    }

    return suggestions;
  }
}
