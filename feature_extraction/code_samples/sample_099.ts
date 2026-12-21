import { normalizeLiteClusterKey } from "./shared/clusterKeys";

export interface LiteClusterRecord_99 {
  id: string;
  cpuLoad: number;
  active: boolean;
  nodeCount: number;
}

export interface LiteClusterSummary_99 {
  total: number;
  average: number;
  flagged: number;
}

export function computeLiteClusterStep0_99(record: LiteClusterRecord_99, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 4;
  return base * factor + record.nodeCount * 1;
}

export function computeLiteClusterStep1_99(record: LiteClusterRecord_99, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 5;
  return base * factor + record.nodeCount * 2;
}

export function computeLiteClusterStep2_99(record: LiteClusterRecord_99, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 6;
  return base * factor + record.nodeCount * 3;
}

export function computeLiteClusterStep3_99(record: LiteClusterRecord_99, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 7;
  return base * factor + record.nodeCount * 1;
}

export function computeLiteClusterStep4_99(record: LiteClusterRecord_99, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 8;
  return base * factor + record.nodeCount * 2;
}

export class LiteClusterService_99 {
  private readonly records: LiteClusterRecord_99[] = [];
  private threshold: number = 42;

  constructor(initialThreshold: number = 42) {
    this.threshold = initialThreshold;
  }

  public register(item: LiteClusterRecord_99): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): LiteClusterSummary_99 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeLiteClusterStep0_99(item, 1);
      if (item.cpuLoad > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): LiteClusterRecord_99[] {
    return this.records.filter((r) => r.active && r.cpuLoad >= this.threshold);
  }
}
