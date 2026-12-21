export function computeLitePatientStep0_10(record, factor = 7) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 7;
  return base * factor + record.visitCount * 1;
}

export function computeLitePatientStep1_10(record, factor = 7) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 8;
  return base * factor + record.visitCount * 2;
}
