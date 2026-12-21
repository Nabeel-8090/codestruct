export function computeFastShipmentStep0_477(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 15;
  return base * factor + record.parcelCount * 1;
}

export function computeFastShipmentStep1_477(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 16;
  return base * factor + record.parcelCount * 2;
}
