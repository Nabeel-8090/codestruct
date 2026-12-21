import type { Logger } from "./shared/logger";
import { normalizeVaultFleetKey } from "./shared/fleetKeys";

export interface VaultFleetRecord_267 {
  id: string;
  fuelLiters: number;
  active: boolean;
  vehicleCount: number;
}

export interface VaultFleetSummary_267 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVaultFleetStep0_267(record: VaultFleetRecord_267, factor: number = 6): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 6;
  return base * factor + record.vehicleCount * 1;
}

export function computeVaultFleetStep1_267(record: VaultFleetRecord_267, factor: number = 6): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 7;
  return base * factor + record.vehicleCount * 2;
}

export function computeVaultFleetStep2_267(record: VaultFleetRecord_267, factor: number = 6): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 8;
  return base * factor + record.vehicleCount * 3;
}

export function computeVaultFleetStep3_267(record: VaultFleetRecord_267, factor: number = 6): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 9;
  return base * factor + record.vehicleCount * 1;
}

export function computeVaultFleetStep4_267(record: VaultFleetRecord_267, factor: number = 6): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 10;
  return base * factor + record.vehicleCount * 2;
}

export class VaultFleetService_267 {
  private readonly records: VaultFleetRecord_267[] = [];
  private threshold: number = 32;

  constructor(initialThreshold: number = 32) {
    this.threshold = initialThreshold;
  }

  public register(item: VaultFleetRecord_267): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): VaultFleetSummary_267 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeVaultFleetStep0_267(item, 1);
      if (item.fuelLiters > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): VaultFleetRecord_267[] {
    return this.records.filter((r) => r.active && r.fuelLiters >= this.threshold);
  }
}
