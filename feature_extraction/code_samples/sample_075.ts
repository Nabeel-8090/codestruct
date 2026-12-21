import type { Logger } from "./shared/logger";

export interface VertexOrderRecord_75 {
  id: string;
  subtotal: number;
  active: boolean;
  itemCount: number;
}

export interface VertexOrderSummary_75 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVertexOrderStep0_75(record: VertexOrderRecord_75, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 15;
  return base * factor + record.itemCount * 1;
}

export function computeVertexOrderStep1_75(record: VertexOrderRecord_75, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 16;
  return base * factor + record.itemCount * 2;
}

export function computeVertexOrderStep2_75(record: VertexOrderRecord_75, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 17;
  return base * factor + record.itemCount * 3;
}

export class VertexOrderService_75 {
  private readonly records: VertexOrderRecord_75[] = [];
  private threshold: number = 5;

  constructor(initialThreshold: number = 5) {
    this.threshold = initialThreshold;
  }

  public register(item: VertexOrderRecord_75): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): VertexOrderSummary_75 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeVertexOrderStep0_75(item, 1);
      if (item.subtotal > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): VertexOrderRecord_75[] {
    return this.records.filter((r) => r.active && r.subtotal >= this.threshold);
  }
}
