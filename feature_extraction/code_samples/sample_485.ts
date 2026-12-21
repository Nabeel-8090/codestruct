export interface AnchorPatientRecord_485 {
  id: string;
  triageScore: number;
  active: boolean;
  visitCount: number;
}

export interface AnchorPatientSummary_485 {
  total: number;
  average: number;
  flagged: number;
}

export function computeAnchorPatientStep0_485(record: AnchorPatientRecord_485, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 7;
  return base * factor + record.visitCount * 1;
}

export function computeAnchorPatientStep1_485(record: AnchorPatientRecord_485, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 8;
  return base * factor + record.visitCount * 2;
}

export class AnchorPatientService_485 {
  private readonly records: AnchorPatientRecord_485[] = [];
  private threshold: number = 27;

  constructor(initialThreshold: number = 27) {
    this.threshold = initialThreshold;
  }

  public register(item: AnchorPatientRecord_485): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): AnchorPatientSummary_485 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeAnchorPatientStep0_485(item, 1);
      if (item.triageScore > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): AnchorPatientRecord_485[] {
    return this.records.filter((r) => r.active && r.triageScore >= this.threshold);
  }
}
