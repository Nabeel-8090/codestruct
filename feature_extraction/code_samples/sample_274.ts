export interface VaultClusterRecord_274 {
  id: string;
  cpuLoad: number;
  active: boolean;
  nodeCount: number;
}

export interface VaultClusterSummary_274 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVaultClusterStep0_274(record: VaultClusterRecord_274, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 5;
  return base * factor + record.nodeCount * 1;
}

export function computeVaultClusterStep1_274(record: VaultClusterRecord_274, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 6;
  return base * factor + record.nodeCount * 2;
}

export function computeVaultClusterStep2_274(record: VaultClusterRecord_274, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 7;
  return base * factor + record.nodeCount * 3;
}

export class VaultClusterService_274 {
  private readonly records: VaultClusterRecord_274[] = [];
  private threshold: number = 43;

  constructor(initialThreshold: number = 43) {
    this.threshold = initialThreshold;
  }

  public register(item: VaultClusterRecord_274): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): VaultClusterSummary_274 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeVaultClusterStep0_274(item, 1);
      if (item.cpuLoad > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): VaultClusterRecord_274[] {
    return this.records.filter((r) => r.active && r.cpuLoad >= this.threshold);
  }
}
