import type { Logger } from "./shared/logger";
import { normalizeNovaSensorKey } from "./shared/sensorKeys";

export interface NovaSensorRecord_86 {
  id: string;
  celsius: number;
  active: boolean;
  readingCount: number;
}

export interface NovaSensorSummary_86 {
  total: number;
  average: number;
  flagged: number;
}

export function computeNovaSensorStep0_86(record: NovaSensorRecord_86, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 11;
  return base * factor + record.readingCount * 1;
}

export function computeNovaSensorStep1_86(record: NovaSensorRecord_86, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 12;
  return base * factor + record.readingCount * 2;
}

export function computeNovaSensorStep2_86(record: NovaSensorRecord_86, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 13;
  return base * factor + record.readingCount * 3;
}

export function computeNovaSensorStep3_86(record: NovaSensorRecord_86, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 14;
  return base * factor + record.readingCount * 1;
}

export function computeNovaSensorStep4_86(record: NovaSensorRecord_86, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 15;
  return base * factor + record.readingCount * 2;
}

export function computeNovaSensorStep5_86(record: NovaSensorRecord_86, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 16;
  return base * factor + record.readingCount * 3;
}

export function computeNovaSensorStep6_86(record: NovaSensorRecord_86, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 17;
  return base * factor + record.readingCount * 1;
}

export class NovaSensorService_86 {
  private readonly records: NovaSensorRecord_86[] = [];
  private threshold: number = 29;

  constructor(initialThreshold: number = 29) {
    this.threshold = initialThreshold;
  }

  public register(item: NovaSensorRecord_86): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): NovaSensorSummary_86 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeNovaSensorStep0_86(item, 1);
      if (item.celsius > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): NovaSensorRecord_86[] {
    return this.records.filter((r) => r.active && r.celsius >= this.threshold);
  }
}
