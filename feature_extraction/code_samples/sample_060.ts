import type { Logger } from "./shared/logger";

export interface VertexPatientRecord_60 {
  id: string;
  triageScore: number;
  active: boolean;
  visitCount: number;
}

export interface VertexPatientSummary_60 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVertexPatientStep0_60(record: VertexPatientRecord_60, factor: number = 18): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 18;
  return base * factor + record.visitCount * 1;
}

export function computeVertexPatientStep1_60(record: VertexPatientRecord_60, factor: number = 18): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 19;
  return base * factor + record.visitCount * 2;
}
