import type { Logger } from "./shared/logger";
import { normalizePeakClusterKey } from "./shared/clusterKeys";

export interface PeakClusterRecord_149 {
  id: string;
  cpuLoad: number;
  active: boolean;
  nodeCount: number;
}

export interface PeakClusterSummary_149 {
  total: number;
  average: number;
  flagged: number;
}

export function computePeakClusterStep0_149(record: PeakClusterRecord_149, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 11;
  return base * factor + record.nodeCount * 1;
}

export function computePeakClusterStep1_149(record: PeakClusterRecord_149, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 12;
  return base * factor + record.nodeCount * 2;
}

export function computePeakClusterStep2_149(record: PeakClusterRecord_149, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 13;
  return base * factor + record.nodeCount * 3;
}

export function computePeakClusterStep3_149(record: PeakClusterRecord_149, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 14;
  return base * factor + record.nodeCount * 1;
}

export function computePeakClusterStep4_149(record: PeakClusterRecord_149, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 15;
  return base * factor + record.nodeCount * 2;
}

export class PeakClusterService_149 {
  private readonly records: PeakClusterRecord_149[] = [];
  private threshold: number = 5;

  constructor(initialThreshold: number = 5) {
    this.threshold = initialThreshold;
  }

  public register(item: PeakClusterRecord_149): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): PeakClusterSummary_149 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computePeakClusterStep0_149(item, 1);
      if (item.cpuLoad > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): PeakClusterRecord_149[] {
    return this.records.filter((r) => r.active && r.cpuLoad >= this.threshold);
  }
}
