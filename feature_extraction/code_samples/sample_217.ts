import type { Logger } from "./shared/logger";
import { normalizePulseFleetKey } from "./shared/fleetKeys";

export interface PulseFleetRecord_217 {
  id: string;
  fuelLiters: number;
  active: boolean;
  vehicleCount: number;
}

export interface PulseFleetSummary_217 {
  total: number;
  average: number;
  flagged: number;
}

export function computePulseFleetStep0_217(record: PulseFleetRecord_217, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 4;
  return base * factor + record.vehicleCount * 1;
}

export function computePulseFleetStep1_217(record: PulseFleetRecord_217, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 5;
  return base * factor + record.vehicleCount * 2;
}

export function computePulseFleetStep2_217(record: PulseFleetRecord_217, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 6;
  return base * factor + record.vehicleCount * 3;
}

export function computePulseFleetStep3_217(record: PulseFleetRecord_217, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 7;
  return base * factor + record.vehicleCount * 1;
}

export function computePulseFleetStep4_217(record: PulseFleetRecord_217, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 8;
  return base * factor + record.vehicleCount * 2;
}

export class PulseFleetService_217 {
  private readonly records: PulseFleetRecord_217[] = [];
  private threshold: number = 44;

  constructor(initialThreshold: number = 44) {
    this.threshold = initialThreshold;
  }

  public register(item: PulseFleetRecord_217): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): PulseFleetSummary_217 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computePulseFleetStep0_217(item, 1);
      if (item.fuelLiters > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): PulseFleetRecord_217[] {
    return this.records.filter((r) => r.active && r.fuelLiters >= this.threshold);
  }
}
