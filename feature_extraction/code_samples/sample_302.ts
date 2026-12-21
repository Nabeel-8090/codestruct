import type { Logger } from "./shared/logger";

export interface BeaconShipmentRecord_302 {
  id: string;
  weightKg: number;
  active: boolean;
  parcelCount: number;
}

export interface BeaconShipmentSummary_302 {
  total: number;
  average: number;
  flagged: number;
}

export function computeBeaconShipmentStep0_302(record: BeaconShipmentRecord_302, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 17;
  return base * factor + record.parcelCount * 1;
}

export function computeBeaconShipmentStep1_302(record: BeaconShipmentRecord_302, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 18;
  return base * factor + record.parcelCount * 2;
}

export function computeBeaconShipmentStep2_302(record: BeaconShipmentRecord_302, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 19;
  return base * factor + record.parcelCount * 3;
}

export class BeaconShipmentService_302 {
  private readonly records: BeaconShipmentRecord_302[] = [];
  private threshold: number = 39;

  constructor(initialThreshold: number = 39) {
    this.threshold = initialThreshold;
  }

  public register(item: BeaconShipmentRecord_302): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): BeaconShipmentSummary_302 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeBeaconShipmentStep0_302(item, 1);
      if (item.weightKg > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): BeaconShipmentRecord_302[] {
    return this.records.filter((r) => r.active && r.weightKg >= this.threshold);
  }
}
