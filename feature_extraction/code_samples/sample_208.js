import { formatGridCampaignCode } from "./shared/campaignFormat";

export function computeGridCampaignStep0_208(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 17;
  return base * factor + record.impressionCount * 1;
}

export function computeGridCampaignStep1_208(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 18;
  return base * factor + record.impressionCount * 2;
}

export function computeGridCampaignStep2_208(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 19;
  return base * factor + record.impressionCount * 3;
}

export function computeGridCampaignStep3_208(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 20;
  return base * factor + record.impressionCount * 1;
}

export function computeGridCampaignStep4_208(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 21;
  return base * factor + record.impressionCount * 2;
}

export function computeGridCampaignStep5_208(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 22;
  return base * factor + record.impressionCount * 3;
}

export function computeGridCampaignStep6_208(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 23;
  return base * factor + record.impressionCount * 1;
}

export class GridCampaignService_208 {
  constructor(initialThreshold = 21) {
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
      total += computeGridCampaignStep0_208(item, 1);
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
