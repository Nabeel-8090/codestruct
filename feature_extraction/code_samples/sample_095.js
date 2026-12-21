export function computePeakWorkflowStep0_95(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 6;
  return base * factor + record.stageCount * 1;
}

export function computePeakWorkflowStep1_95(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 7;
  return base * factor + record.stageCount * 2;
}
