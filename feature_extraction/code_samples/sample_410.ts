import { normalizeRelayPatientKey } from "./shared/patientKeys";

export interface RelayPatientRecord_410 {
  id: string;
  triageScore: number;
  active: boolean;
  visitCount: number;
}

export interface RelayPatientSummary_410 {
  total: number;
  average: number;
  flagged: number;
}

export function computeRelayPatientStep0_410(record: RelayPatientRecord_410, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 7;
  return base * factor + record.visitCount * 1;
}

export function computeRelayPatientStep1_410(record: RelayPatientRecord_410, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 8;
  return base * factor + record.visitCount * 2;
}

export function computeRelayPatientStep2_410(record: RelayPatientRecord_410, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 9;
  return base * factor + record.visitCount * 3;
}

export function computeRelayPatientStep3_410(record: RelayPatientRecord_410, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 10;
  return base * factor + record.visitCount * 1;
}

export function computeRelayPatientStep4_410(record: RelayPatientRecord_410, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 11;
  return base * factor + record.visitCount * 2;
}

export class RelayPatientService_410 {
  private readonly records: RelayPatientRecord_410[] = [];
  private threshold: number = 7;

  constructor(initialThreshold: number = 7) {
    this.threshold = initialThreshold;
  }

  public register(item: RelayPatientRecord_410): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): RelayPatientSummary_410 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeRelayPatientStep0_410(item, 1);
      if (item.triageScore > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): RelayPatientRecord_410[] {
    return this.records.filter((r) => r.active && r.triageScore >= this.threshold);
  }
}
