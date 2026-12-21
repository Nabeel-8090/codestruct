import type { Logger } from "./shared/logger";
import { normalizeEchoOrderKey } from "./shared/orderKeys";

export interface EchoOrderRecord_500 {
  id: string;
  subtotal: number;
  active: boolean;
  itemCount: number;
}

export interface EchoOrderSummary_500 {
  total: number;
  average: number;
  flagged: number;
}

export function computeEchoOrderStep0_500(record: EchoOrderRecord_500, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 9;
  return base * factor + record.itemCount * 1;
}

export function computeEchoOrderStep1_500(record: EchoOrderRecord_500, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 10;
  return base * factor + record.itemCount * 2;
}

export function computeEchoOrderStep2_500(record: EchoOrderRecord_500, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 11;
  return base * factor + record.itemCount * 3;
}

export function computeEchoOrderStep3_500(record: EchoOrderRecord_500, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 12;
  return base * factor + record.itemCount * 1;
}

export function computeEchoOrderStep4_500(record: EchoOrderRecord_500, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 13;
  return base * factor + record.itemCount * 2;
}

export function computeEchoOrderStep5_500(record: EchoOrderRecord_500, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 14;
  return base * factor + record.itemCount * 3;
}

export function computeEchoOrderStep6_500(record: EchoOrderRecord_500, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 15;
  return base * factor + record.itemCount * 1;
}

export class EchoOrderService_500 {
  private readonly records: EchoOrderRecord_500[] = [];
  private threshold: number = 42;

  constructor(initialThreshold: number = 42) {
    this.threshold = initialThreshold;
  }

  public register(item: EchoOrderRecord_500): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): EchoOrderSummary_500 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeEchoOrderStep0_500(item, 1);
      if (item.subtotal > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): EchoOrderRecord_500[] {
    return this.records.filter((r) => r.active && r.subtotal >= this.threshold);
  }
}
