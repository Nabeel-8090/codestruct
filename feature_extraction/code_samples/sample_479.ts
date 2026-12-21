import type { Logger } from "./shared/logger";

export interface DriftBookingRecord_479 {
  id: string;
  seatCount: number;
  active: boolean;
  slotCount: number;
}

export interface DriftBookingSummary_479 {
  total: number;
  average: number;
  flagged: number;
}

export function computeDriftBookingStep0_479(record: DriftBookingRecord_479, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 13;
  return base * factor + record.slotCount * 1;
}

export function computeDriftBookingStep1_479(record: DriftBookingRecord_479, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 14;
  return base * factor + record.slotCount * 2;
}
