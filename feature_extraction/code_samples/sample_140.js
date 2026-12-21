export function computeNovaCatalogStep0_140(record, factor = 14) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 14;
  return base * factor + record.productCount * 1;
}

export function computeNovaCatalogStep1_140(record, factor = 14) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 15;
  return base * factor + record.productCount * 2;
}

export function computeNovaCatalogStep2_140(record, factor = 14) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 16;
  return base * factor + record.productCount * 3;
}

export class NovaCatalogService_140 {
  constructor(initialThreshold = 11) {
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
      total += computeNovaCatalogStep0_140(item, 1);
      if (item.unitPrice > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.unitPrice >= this.threshold);
  }
}
