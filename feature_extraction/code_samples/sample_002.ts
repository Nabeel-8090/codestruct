export interface FastShipmentRecord_2 {
  id: string;
  weightKg: number;
  active: boolean;
  parcelCount: number;
}

export interface FastShipmentSummary_2 {
  total: number;
  average: number;
  flagged: number;
}

export function computeFastShipmentStep0_2(record: FastShipmentRecord_2, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 4;
  return base * factor + record.parcelCount * 1;
}

export function computeFastShipmentStep1_2(record: FastShipmentRecord_2, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 5;
  return base * factor + record.parcelCount * 2;
}

export function computeFastShipmentStep2_2(record: FastShipmentRecord_2, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 6;
  return base * factor + record.parcelCount * 3;
}

export class FastShipmentService_2 {
  private readonly records: FastShipmentRecord_2[] = [];
  private threshold: number = 16;

  constructor(initialThreshold: number = 16) {
    this.threshold = initialThreshold;
  }

  public register(item: FastShipmentRecord_2): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): FastShipmentSummary_2 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeFastShipmentStep0_2(item, 1);
      if (item.weightKg > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): FastShipmentRecord_2[] {
    return this.records.filter((r) => r.active && r.weightKg >= this.threshold);
  }
}
