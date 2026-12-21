import { normalizeNovaFleetKey } from "./shared/fleetKeys";

export interface NovaFleetRecord_92 {
  id: string;
  fuelLiters: number;
  active: boolean;
  vehicleCount: number;
}

export interface NovaFleetSummary_92 {
  total: number;
  average: number;
  flagged: number;
}

export function computeNovaFleetStep0_92(record: NovaFleetRecord_92, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 2;
  return base * factor + record.vehicleCount * 1;
}

export function computeNovaFleetStep1_92(record: NovaFleetRecord_92, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 3;
  return base * factor + record.vehicleCount * 2;
}

export function computeNovaFleetStep2_92(record: NovaFleetRecord_92, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 4;
  return base * factor + record.vehicleCount * 3;
}

export function computeNovaFleetStep3_92(record: NovaFleetRecord_92, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 5;
  return base * factor + record.vehicleCount * 1;
}

export function computeNovaFleetStep4_92(record: NovaFleetRecord_92, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 6;
  return base * factor + record.vehicleCount * 2;
}

export class NovaFleetService_92 {
  private readonly records: NovaFleetRecord_92[] = [];
  private threshold: number = 37;

  constructor(initialThreshold: number = 37) {
    this.threshold = initialThreshold;
  }

  public register(item: NovaFleetRecord_92): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): NovaFleetSummary_92 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeNovaFleetStep0_92(item, 1);
      if (item.fuelLiters > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): NovaFleetRecord_92[] {
    return this.records.filter((r) => r.active && r.fuelLiters >= this.threshold);
  }
}
