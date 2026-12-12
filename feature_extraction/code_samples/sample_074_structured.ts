export type FulfillmentStatus =
  | 'pending'
  | 'allocated'
  | 'partially_shipped'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type ParcelStatus = 'planned' | 'packed' | 'shipped' | 'delivered';
export type RmaReason = 'damaged' | 'defective' | 'wrong_item' | 'not_needed';
export type RmaStatus = 'requested' | 'approved' | 'rejected' | 'received' | 'refunded';

export interface WarehouseNode {
  readonly warehouseId: string;
  readonly regionCode: string;
  readonly priority: number;
  readonly supportsHazmat: boolean;
  readonly supportsColdChain: boolean;
  readonly stockBySku: Record<string, number>;
}

export interface OrderLineItem {
  readonly sku: string;
  readonly quantity: number;
  readonly unitPriceCents: number;
  readonly weightGrams: number;
  readonly hazmat: boolean;
  readonly coldChain: boolean;
}

export interface FulfillmentOrder {
  readonly orderId: string;
  readonly customerId: string;
  readonly destinationRegion: string;
  readonly allowSplitShipment: boolean;
  readonly createdAtMs: number;
  readonly lines: readonly OrderLineItem[];
}

export interface ParcelLine {
  readonly sku: string;
  readonly quantity: number;
}

export interface ShipmentParcel {
  readonly parcelId: string;
  readonly orderId: string;
  readonly warehouseId: string;
  readonly lines: readonly ParcelLine[];
  readonly totalWeightGrams: number;
  readonly shippingCostCents: number;
  status: ParcelStatus;
  shippedAtMs?: number;
  deliveredAtMs?: number;
}

export interface FulfillmentPlan {
  readonly orderId: string;
  status: FulfillmentStatus;
  readonly parcels: ShipmentParcel[];
  readonly unfulfilledSkus: readonly string[];
  readonly totalShippingCents: number;
}

export interface RmaRequestInput {
  readonly rmaId: string;
  readonly orderId: string;
  readonly sku: string;
  readonly quantity: number;
  readonly reason: RmaReason;
  readonly requestedAtMs: number;
}

export interface RmaRecord {
  readonly rmaId: string;
  readonly orderId: string;
  readonly sku: string;
  readonly quantity: number;
  readonly reason: RmaReason;
  status: RmaStatus;
  refundCents: number;
  restockWarehouseId?: string;
  readonly requestedAtMs: number;
  resolvedAtMs?: number;
}

const BASE_DOMESTIC_CENTS = 599;
const BASE_REGIONAL_CENTS = 1199;
const PER_KG_SURCHARGE_CENTS = 180;
const SPECIAL_HANDLING_CENTS = 450;
const RETURN_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

function canWarehouseHandleLine(warehouse: WarehouseNode, line: OrderLineItem): boolean {
  if (line.hazmat && !warehouse.supportsHazmat) return false;
  if (line.coldChain && !warehouse.supportsColdChain) return false;
  return true;
}

function rankWarehousesForRegion(warehouses: readonly WarehouseNode[], destinationRegion: string): WarehouseNode[] {
  return [...warehouses].sort((a, b) => {
    const aLocal = a.regionCode === destinationRegion ? 0 : 1;
    const bLocal = b.regionCode === destinationRegion ? 0 : 1;
    return aLocal !== bLocal ? aLocal - bLocal : a.priority - b.priority;
  });
}

function calculateShippingCents(totalWeightGrams: number, isSameRegion: boolean, requiresSpecial: boolean): number {
  const base = isSameRegion ? BASE_DOMESTIC_CENTS : BASE_REGIONAL_CENTS;
  const weightKg = Math.ceil(Math.max(1, totalWeightGrams) / 1000);
  return base + weightKg * PER_KG_SURCHARGE_CENTS + (requiresSpecial ? SPECIAL_HANDLING_CENTS : 0);
}

function buildParcel(
  parcelId: string,
  order: FulfillmentOrder,
  warehouse: WarehouseNode,
  allocatedLines: readonly { line: OrderLineItem; quantity: number }[]
): ShipmentParcel {
  let totalWeightGrams = 0;
  let requiresSpecial = false;
  const parcelLines: ParcelLine[] = [];

  for (const entry of allocatedLines) {
    totalWeightGrams += entry.line.weightGrams * entry.quantity;
    if (entry.line.hazmat || entry.line.coldChain) requiresSpecial = true;
    parcelLines.push({ sku: entry.line.sku, quantity: entry.quantity });
  }

  return {
    parcelId,
    orderId: order.orderId,
    warehouseId: warehouse.warehouseId,
    lines: parcelLines,
    totalWeightGrams,
    shippingCostCents: calculateShippingCents(totalWeightGrams, warehouse.regionCode === order.destinationRegion, requiresSpecial),
    status: 'planned',
  };
}

export class OrderFulfillmentService {
  private readonly warehouses = new Map<string, WarehouseNode>();
  private readonly orders = new Map<string, FulfillmentOrder>();
  private readonly plans = new Map<string, FulfillmentPlan>();
  private readonly rmas = new Map<string, RmaRecord>();

  public registerWarehouse(node: WarehouseNode): void {
    this.warehouses.set(node.warehouseId, { ...node, stockBySku: { ...node.stockBySku } });
  }

  public getWarehouseStock(warehouseId: string, sku: string): number {
    return this.warehouses.get(warehouseId)?.stockBySku[sku] ?? 0;
  }

  public planFulfillment(order: FulfillmentOrder): FulfillmentPlan {
    this.orders.set(order.orderId, order);
    const ranked = rankWarehousesForRegion(Array.from(this.warehouses.values()), order.destinationRegion);
    const singleWarehouse = this.findSingleFulfillingWarehouse(ranked, order.lines);

    if (singleWarehouse) {
      this.deductStock(singleWarehouse, order.lines.map((l) => ({ sku: l.sku, quantity: l.quantity })));
      const parcel = buildParcel(`${order.orderId}-P1`, order, singleWarehouse, order.lines.map((line) => ({ line, quantity: line.quantity })));
      const plan: FulfillmentPlan = {
        orderId: order.orderId,
        status: 'allocated',
        parcels: [parcel],
        unfulfilledSkus: [],
        totalShippingCents: parcel.shippingCostCents,
      };
      this.plans.set(order.orderId, plan);
      return plan;
    }

    if (!order.allowSplitShipment) {
      const rejectedPlan: FulfillmentPlan = {
        orderId: order.orderId,
        status: 'pending',
        parcels: [],
        unfulfilledSkus: order.lines.map((l) => l.sku),
        totalShippingCents: 0,
      };
      this.plans.set(order.orderId, rejectedPlan);
      return rejectedPlan;
    }

    return this.allocateSplitShipment(order, ranked);
  }

  public advanceParcelStatus(orderId: string, parcelId: string, nextStatus: 'shipped' | 'delivered', timestampMs: number): boolean {
    const plan = this.plans.get(orderId);
    const parcel = plan?.parcels.find((p) => p.parcelId === parcelId);
    if (!plan || !parcel) return false;

    parcel.status = nextStatus;
    if (nextStatus === 'shipped') parcel.shippedAtMs = timestampMs;
    else parcel.deliveredAtMs = timestampMs;

    plan.status = this.deriveOrderStatus(plan.parcels, plan.unfulfilledSkus.length > 0);
    return true;
  }

  public requestRma(input: RmaRequestInput): RmaRecord {
    const order = this.orders.get(input.orderId);
    const plan = this.plans.get(input.orderId);
    if (!order || !plan) throw new Error(`Order ${input.orderId} not found for RMA`);

    const line = order.lines.find((l) => l.sku === input.sku);
    if (!line || input.quantity <= 0 || input.quantity > line.quantity) {
      throw new Error(`Invalid RMA quantity or SKU ${input.sku}`);
    }

    const latestDeliveryMs = this.findLatestDeliveryMs(plan.parcels);
    const withinWindow = latestDeliveryMs !== null && input.requestedAtMs - latestDeliveryMs <= RETURN_WINDOW_MS;
    const autoReject = !withinWindow && input.reason === 'not_needed';

    const record: RmaRecord = {
      rmaId: input.rmaId,
      orderId: input.orderId,
      sku: input.sku,
      quantity: input.quantity,
      reason: input.reason,
      status: autoReject ? 'rejected' : 'requested',
      refundCents: 0,
      requestedAtMs: input.requestedAtMs,
    };
    this.rmas.set(record.rmaId, record);
    return record;
  }

  public processRmaReceipt(rmaId: string, approve: boolean, restockWarehouseId: string | undefined, resolvedAtMs: number): RmaRecord {
    const record = this.rmas.get(rmaId);
    const order = record ? this.orders.get(record.orderId) : undefined;
    if (!record || !order) throw new Error(`RMA ${rmaId} not found`);
    if (record.status === 'rejected' || record.status === 'refunded') return record;

    if (!approve) {
      record.status = 'rejected';
      record.resolvedAtMs = resolvedAtMs;
      return record;
    }

    const line = order.lines.find((l) => l.sku === record.sku);
    const unitPrice = line ? line.unitPriceCents : 0;
    const restockingFee = record.reason === 'not_needed' ? Math.round(unitPrice * record.quantity * 0.15) : 0;
    record.refundCents = Math.max(0, unitPrice * record.quantity - restockingFee);
    record.status = 'refunded';
    record.resolvedAtMs = resolvedAtMs;

    if (restockWarehouseId && record.reason !== 'damaged' && record.reason !== 'defective') {
      const warehouse = this.warehouses.get(restockWarehouseId);
      if (warehouse) {
        warehouse.stockBySku[record.sku] = (warehouse.stockBySku[record.sku] ?? 0) + record.quantity;
        record.restockWarehouseId = restockWarehouseId;
      }
    }
    return record;
  }

  private findSingleFulfillingWarehouse(ranked: readonly WarehouseNode[], lines: readonly OrderLineItem[]): WarehouseNode | undefined {
    return ranked.find((warehouse) =>
      lines.every((line) => canWarehouseHandleLine(warehouse, line) && (warehouse.stockBySku[line.sku] ?? 0) >= line.quantity)
    );
  }

  private allocateSplitShipment(order: FulfillmentOrder, ranked: readonly WarehouseNode[]): FulfillmentPlan {
    const remainingBySku = new Map<string, number>(order.lines.map((l) => [l.sku, l.quantity]));
    const allocationsByWarehouse = new Map<string, { line: OrderLineItem; quantity: number }[]>();

    for (const warehouse of ranked) {
      for (const line of order.lines) {
        const needed = remainingBySku.get(line.sku) ?? 0;
        if (needed <= 0 || !canWarehouseHandleLine(warehouse, line)) continue;
        const available = warehouse.stockBySku[line.sku] ?? 0;
        const take = Math.min(needed, available);
        if (take <= 0) continue;

        warehouse.stockBySku[line.sku] = available - take;
        remainingBySku.set(line.sku, needed - take);
        const list = allocationsByWarehouse.get(warehouse.warehouseId) ?? [];
        list.push({ line, quantity: take });
        allocationsByWarehouse.set(warehouse.warehouseId, list);
      }
    }

    const parcels: ShipmentParcel[] = [];
    let parcelIndex = 1;
    for (const [warehouseId, entries] of allocationsByWarehouse.entries()) {
      parcels.push(buildParcel(`${order.orderId}-P${parcelIndex++}`, order, this.warehouses.get(warehouseId)!, entries));
    }

    const unfulfilledSkus = Array.from(remainingBySku.entries())
      .filter(([, rem]) => rem > 0)
      .map(([sku]) => sku);

    const totalShippingCents = parcels.reduce((sum, p) => sum + p.shippingCostCents, 0);
    const status: FulfillmentStatus =
      parcels.length === 0 ? 'pending' : unfulfilledSkus.length > 0 ? 'partially_shipped' : 'allocated';

    const plan: FulfillmentPlan = { orderId: order.orderId, status, parcels, unfulfilledSkus, totalShippingCents };
    this.plans.set(order.orderId, plan);
    return plan;
  }

  private deductStock(warehouse: WarehouseNode, items: readonly ParcelLine[]): void {
    for (const item of items) {
      warehouse.stockBySku[item.sku] = (warehouse.stockBySku[item.sku] ?? 0) - item.quantity;
    }
  }

  private deriveOrderStatus(parcels: readonly ShipmentParcel[], hasUnfulfilled: boolean): FulfillmentStatus {
    if (parcels.length === 0) return 'pending';
    if (parcels.every((p) => p.status === 'delivered') && !hasUnfulfilled) return 'delivered';
    if (parcels.every((p) => p.status === 'shipped' || p.status === 'delivered') && !hasUnfulfilled) return 'shipped';
    if (parcels.some((p) => p.status === 'shipped' || p.status === 'delivered')) return 'partially_shipped';
    return 'allocated';
  }

  private findLatestDeliveryMs(parcels: readonly ShipmentParcel[]): number | null {
    let latest: number | null = null;
    for (const parcel of parcels) {
      if (parcel.deliveredAtMs !== undefined) {
        latest = latest === null ? parcel.deliveredAtMs : Math.max(latest, parcel.deliveredAtMs);
      }
    }
    return latest;
  }
}
