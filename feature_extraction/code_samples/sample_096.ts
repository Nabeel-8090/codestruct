export interface VertexReserveRecord_96 {
  id: string;
  yieldBps: number;
  active: boolean;
  assetCount: number;
}

export interface VertexReserveSummary_96 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVertexReserveStep0_96(record: VertexReserveRecord_96, factor: number = 10): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 10;
  return base * factor + record.assetCount * 1;
}

export function computeVertexReserveStep1_96(record: VertexReserveRecord_96, factor: number = 10): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 11;
  return base * factor + record.assetCount * 2;
}

export function computeVertexReserveStep2_96(record: VertexReserveRecord_96, factor: number = 10): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 12;
  return base * factor + record.assetCount * 3;
}

export class VertexReserveService_96 {
  private readonly records: VertexReserveRecord_96[] = [];
  private threshold: number = 24;

  constructor(initialThreshold: number = 24) {
    this.threshold = initialThreshold;
  }

  public register(item: VertexReserveRecord_96): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): VertexReserveSummary_96 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeVertexReserveStep0_96(item, 1);
      if (item.yieldBps > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): VertexReserveRecord_96[] {
    return this.records.filter((r) => r.active && r.yieldBps >= this.threshold);
  }
}
