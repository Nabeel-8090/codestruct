export function computeNovaWorkflowStep0_70(record, factor = 3) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 3;
  return base * factor + record.stageCount * 1;
}

export function computeNovaWorkflowStep1_70(record, factor = 3) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 4;
  return base * factor + record.stageCount * 2;
}

export function computeNovaWorkflowStep2_70(record, factor = 3) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 5;
  return base * factor + record.stageCount * 3;
}

export class NovaWorkflowService_70 {
  constructor(initialThreshold = 16) {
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
      total += computeNovaWorkflowStep0_70(item, 1);
      if (item.retryLimit > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.retryLimit >= this.threshold);
  }
}
