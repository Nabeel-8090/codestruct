export function computeDriftCampaignStep0_433(record, factor = 7) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 7;
  return base * factor + record.impressionCount * 1;
}

export function computeDriftCampaignStep1_433(record, factor = 7) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 8;
  return base * factor + record.impressionCount * 2;
}

export class DriftCampaignService_433 {
  constructor(initialThreshold = 28) {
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
      total += computeDriftCampaignStep0_433(item, 1);
      if (item.clickRate > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.clickRate >= this.threshold);
  }
}
