export function computeEchoPatientStep0_435(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 15;
  return base * factor + record.visitCount * 1;
}

export function computeEchoPatientStep1_435(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 16;
  return base * factor + record.visitCount * 2;
}

export class EchoPatientService_435 {
  constructor(initialThreshold = 26) {
    this.records = [];
    this.threshold = initialThreshold;
  }

  register(item) {
    if (!item || !item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  summarize() {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeEchoPatientStep0_435(item, 1);
      if (item.triageScore > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.triageScore >= this.threshold);
  }
}
