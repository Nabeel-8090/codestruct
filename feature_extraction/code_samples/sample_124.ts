import type { Logger } from "./shared/logger";
import { normalizePrimeClusterKey } from "./shared/clusterKeys";

export interface PrimeClusterRecord_124 {
  id: string;
  cpuLoad: number;
  active: boolean;
  nodeCount: number;
}

export interface PrimeClusterSummary_124 {
  total: number;
  average: number;
  flagged: number;
}

export function computePrimeClusterStep0_124(record: PrimeClusterRecord_124, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 14;
  return base * factor + record.nodeCount * 1;
}

export function computePrimeClusterStep1_124(record: PrimeClusterRecord_124, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 15;
  return base * factor + record.nodeCount * 2;
}

export function computePrimeClusterStep2_124(record: PrimeClusterRecord_124, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 16;
  return base * factor + record.nodeCount * 3;
}

export function computePrimeClusterStep3_124(record: PrimeClusterRecord_124, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 17;
  return base * factor + record.nodeCount * 1;
}

export function computePrimeClusterStep4_124(record: PrimeClusterRecord_124, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 18;
  return base * factor + record.nodeCount * 2;
}

export class PrimeClusterService_124 {
  private readonly records: PrimeClusterRecord_124[] = [];
  private threshold: number = 34;

  constructor(initialThreshold: number = 34) {
    this.threshold = initialThreshold;
  }

  public register(item: PrimeClusterRecord_124): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): PrimeClusterSummary_124 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computePrimeClusterStep0_124(item, 1);
      if (item.cpuLoad > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): PrimeClusterRecord_124[] {
    return this.records.filter((r) => r.active && r.cpuLoad >= this.threshold);
  }
}
