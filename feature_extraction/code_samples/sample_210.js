export function computeVertexPatientStep0_210(record, factor = 9) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 9;
  return base * factor + record.visitCount * 1;
}

export function computeVertexPatientStep1_210(record, factor = 9) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 10;
  return base * factor + record.visitCount * 2;
}

export function computeVertexPatientStep2_210(record, factor = 9) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.triageScore) + 11;
  return base * factor + record.visitCount * 3;
}

export class VertexPatientService_210 {
  constructor(initialThreshold = 13) {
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
      total += computeVertexPatientStep0_210(item, 1);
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
