export interface NovaDispatchRecord_97 {
  id: string;
  distanceKm: number;
  active: boolean;
  routeCount: number;
}

export interface NovaDispatchSummary_97 {
  total: number;
  average: number;
  flagged: number;
}

export function computeNovaDispatchStep0_97(record: NovaDispatchRecord_97, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 14;
  return base * factor + record.routeCount * 1;
}

export function computeNovaDispatchStep1_97(record: NovaDispatchRecord_97, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 15;
  return base * factor + record.routeCount * 2;
}

export function computeNovaDispatchStep2_97(record: NovaDispatchRecord_97, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 16;
  return base * factor + record.routeCount * 3;
}

export class NovaDispatchService_97 {
  private readonly records: NovaDispatchRecord_97[] = [];
  private threshold: number = 13;

  constructor(initialThreshold: number = 13) {
    this.threshold = initialThreshold;
  }

  public register(item: NovaDispatchRecord_97): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): NovaDispatchSummary_97 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeNovaDispatchStep0_97(item, 1);
      if (item.distanceKm > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): NovaDispatchRecord_97[] {
    return this.records.filter((r) => r.active && r.distanceKm >= this.threshold);
  }
}
