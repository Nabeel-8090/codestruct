import type { Logger } from "./shared/logger";

export interface OrbitBookingRecord_304 {
  id: string;
  seatCount: number;
  active: boolean;
  slotCount: number;
}

export interface OrbitBookingSummary_304 {
  total: number;
  average: number;
  flagged: number;
}

export function computeOrbitBookingStep0_304(record: OrbitBookingRecord_304, factor: number = 16): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 16;
  return base * factor + record.slotCount * 1;
}

export function computeOrbitBookingStep1_304(record: OrbitBookingRecord_304, factor: number = 16): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 17;
  return base * factor + record.slotCount * 2;
}

export function computeOrbitBookingStep2_304(record: OrbitBookingRecord_304, factor: number = 16): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 18;
  return base * factor + record.slotCount * 3;
}

export class OrbitBookingService_304 {
  private readonly records: OrbitBookingRecord_304[] = [];
  private threshold: number = 7;

  constructor(initialThreshold: number = 7) {
    this.threshold = initialThreshold;
  }

  public register(item: OrbitBookingRecord_304): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): OrbitBookingSummary_304 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeOrbitBookingStep0_304(item, 1);
      if (item.seatCount > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): OrbitBookingRecord_304[] {
    return this.records.filter((r) => r.active && r.seatCount >= this.threshold);
  }
}
