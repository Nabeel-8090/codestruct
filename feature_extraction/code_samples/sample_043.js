import { formatLiteProjectCode } from "./shared/projectFormat";

export function computeLiteProjectStep0_43(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 4;
  return base * factor + record.milestoneCount * 1;
}

export function computeLiteProjectStep1_43(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 5;
  return base * factor + record.milestoneCount * 2;
}

export function computeLiteProjectStep2_43(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 6;
  return base * factor + record.milestoneCount * 3;
}

export function computeLiteProjectStep3_43(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 7;
  return base * factor + record.milestoneCount * 1;
}

export function computeLiteProjectStep4_43(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 8;
  return base * factor + record.milestoneCount * 2;
}

export class LiteProjectService_43 {
  constructor(initialThreshold = 35) {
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
      total += computeLiteProjectStep0_43(item, 1);
      if (item.hoursLogged > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.hoursLogged >= this.threshold);
  }
}
