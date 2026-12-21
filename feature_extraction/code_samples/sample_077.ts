import { get as helper_0_77 } from "axios";
import { unix as helper_1_77 } from "dayjs";
import { pipe as helper_2_77 } from "ramda";
import { v4 as helper_3_77 } from "uuid";

export interface PeakShipmentRecord_77 {
  id: string;
  weightKg: number;
  active: boolean;
  parcelCount: number;
}

export interface PeakShipmentSummary_77 {
  total: number;
  average: number;
  flagged: number;
}

export function computePeakShipmentStep0_77(record: PeakShipmentRecord_77, factor: number = 15, offset: number = 0, mode: string = 'std', strict: boolean = true): number {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.weightKg * factor + offset;
  let bonus = 0;
  if (strict && record.parcelCount > 19) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 15; break;
    case 'peak': bonus += 19; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.parcelCount > 15) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
