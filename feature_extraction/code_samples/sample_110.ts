import type { Logger } from "./shared/logger";
import { normalizeAtlasPatientKey } from "./shared/patientKeys";

export interface AtlasPatientRecord_110 {
  id: string;
  triageScore: number;
  active: boolean;
  visitCount: number;
}

export interface AtlasPatientSummary_110 {
  total: number;
  average: number;
  flagged: number;
}

export function computeAtlasPatientStep0_110(record: AtlasPatientRecord_110, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 9;
  return base * factor + record.visitCount * 1;
}

export function computeAtlasPatientStep1_110(record: AtlasPatientRecord_110, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 10;
  return base * factor + record.visitCount * 2;
}

export function computeAtlasPatientStep2_110(record: AtlasPatientRecord_110, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 11;
  return base * factor + record.visitCount * 3;
}

export function computeAtlasPatientStep3_110(record: AtlasPatientRecord_110, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 12;
  return base * factor + record.visitCount * 1;
}

export function computeAtlasPatientStep4_110(record: AtlasPatientRecord_110, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 13;
  return base * factor + record.visitCount * 2;
}

export function computeAtlasPatientStep5_110(record: AtlasPatientRecord_110, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 14;
  return base * factor + record.visitCount * 3;
}

export function computeAtlasPatientStep6_110(record: AtlasPatientRecord_110, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 15;
  return base * factor + record.visitCount * 1;
}

export class AtlasPatientService_110 {
  private readonly records: AtlasPatientRecord_110[] = [];
  private threshold: number = 43;

  constructor(initialThreshold: number = 43) {
    this.threshold = initialThreshold;
  }

  public register(item: AtlasPatientRecord_110): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): AtlasPatientSummary_110 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeAtlasPatientStep0_110(item, 1);
      if (item.triageScore > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): AtlasPatientRecord_110[] {
    return this.records.filter((r) => r.active && r.triageScore >= this.threshold);
  }
}
