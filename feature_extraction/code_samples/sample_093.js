export function computeAtlasProjectStep0_93(record, factor = 11) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 11;
  return base * factor + record.milestoneCount * 1;
}

export function computeAtlasProjectStep1_93(record, factor = 11) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 12;
  return base * factor + record.milestoneCount * 2;
}

export function computeAtlasProjectStep2_93(record, factor = 11) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 13;
  return base * factor + record.milestoneCount * 3;
}

export class AtlasProjectService_93 {
  constructor(initialThreshold = 37) {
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
      total += computeAtlasProjectStep0_93(item, 1);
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
