import type { Logger } from "./shared/logger";

export interface VaultReserveRecord_296 {
  id: string;
  yieldBps: number;
  active: boolean;
  assetCount: number;
}

export interface VaultReserveSummary_296 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVaultReserveStep0_296(record: VaultReserveRecord_296, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 5;
  return base * factor + record.assetCount * 1;
}

export function computeVaultReserveStep1_296(record: VaultReserveRecord_296, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 6;
  return base * factor + record.assetCount * 2;
}

export function computeVaultReserveStep2_296(record: VaultReserveRecord_296, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 7;
  return base * factor + record.assetCount * 3;
}

export class VaultReserveService_296 {
  private readonly records: VaultReserveRecord_296[] = [];
  private threshold: number = 16;

  constructor(initialThreshold: number = 16) {
    this.threshold = initialThreshold;
  }

  public register(item: VaultReserveRecord_296): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): VaultReserveSummary_296 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeVaultReserveStep0_296(item, 1);
      if (item.yieldBps > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): VaultReserveRecord_296[] {
    return this.records.filter((r) => r.active && r.yieldBps >= this.threshold);
  }
}
