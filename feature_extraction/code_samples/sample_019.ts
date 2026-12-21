export interface CoreTenantRecord_19 {
  id: string;
  usagePct: number;
  active: boolean;
  quotaCount: number;
}

export interface CoreTenantSummary_19 {
  total: number;
  average: number;
  flagged: number;
}

export function computeCoreTenantStep0_19(record: CoreTenantRecord_19, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 7;
  return base * factor + record.quotaCount * 1;
}

export function computeCoreTenantStep1_19(record: CoreTenantRecord_19, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 8;
  return base * factor + record.quotaCount * 2;
}

export function computeCoreTenantStep2_19(record: CoreTenantRecord_19, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 9;
  return base * factor + record.quotaCount * 3;
}

export class CoreTenantService_19 {
  private readonly records: CoreTenantRecord_19[] = [];
  private threshold: number = 33;

  constructor(initialThreshold: number = 33) {
    this.threshold = initialThreshold;
  }

  public register(item: CoreTenantRecord_19): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): CoreTenantSummary_19 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeCoreTenantStep0_19(item, 1);
      if (item.usagePct > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): CoreTenantRecord_19[] {
    return this.records.filter((r) => r.active && r.usagePct >= this.threshold);
  }
}
