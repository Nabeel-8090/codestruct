import type { Logger } from "./shared/logger";

export interface MetroPatientRecord_160 {
  id: string;
  triageScore: number;
  active: boolean;
  visitCount: number;
}

export interface MetroPatientSummary_160 {
  total: number;
  average: number;
  flagged: number;
}

export function computeMetroPatientStep0_160(record: MetroPatientRecord_160, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 11;
  return base * factor + record.visitCount * 1;
}

export function computeMetroPatientStep1_160(record: MetroPatientRecord_160, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 12;
  return base * factor + record.visitCount * 2;
}

export function computeMetroPatientStep2_160(record: MetroPatientRecord_160, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 13;
  return base * factor + record.visitCount * 3;
}

export class MetroPatientService_160 {
  private readonly records: MetroPatientRecord_160[] = [];
  private threshold: number = 9;

  constructor(initialThreshold: number = 9) {
    this.threshold = initialThreshold;
  }

  public register(item: MetroPatientRecord_160): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): MetroPatientSummary_160 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeMetroPatientStep0_160(item, 1);
      if (item.triageScore > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): MetroPatientRecord_160[] {
    return this.records.filter((r) => r.active && r.triageScore >= this.threshold);
  }
}
