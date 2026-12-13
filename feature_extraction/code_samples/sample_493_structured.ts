import axios from "axios";
import { v4 as createId } from "uuid";

export type DocumentStatus = "uploading" | "verified" | "shared" | "expired";
export type DocumentTier = "private" | "team" | "public";

export interface DocumentRecord {
  id: string;
  label: string;
  byteSize: number;
  chunks: number;
  region: string;
  tier: DocumentTier;
  status: DocumentStatus;
  active: boolean;
  priority?: number;
}

export interface DocumentSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  private: 1.0,
  team: 0.92,
  public: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  s3_us: 0.04,
  s3_eu: 0.08,
  gcs_us: 0.06,
  gcs_ap: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidDocument(revision: DocumentRecord): boolean {
  if (!revision || !revision.id) {
    return false;
  }
  return revision.byteSize >= 0 && revision.chunks > 0;
}

export function computeBaseValue(revision: DocumentRecord): number {
  if (!isValidDocument(revision)) {
    return 0;
  }
  return roundMetric(revision.byteSize * revision.chunks);
}

export function resolveTierMultiplier(tier: DocumentTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveDocuments(revisions: readonly DocumentRecord[]): DocumentRecord[] {
  return revisions.filter((entry) => entry.active && entry.status !== "expired");
}

export function collectDocumentWarnings(revisions: readonly DocumentRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of revisions) {
    if (!isValidDocument(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.chunks > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(revision: DocumentRecord): number {
  const base = computeBaseValue(revision);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(revision.tier);
  const surcharge = discounted * resolveRegionRate(revision.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(revisions: readonly DocumentRecord[]): Record<string, DocumentRecord[]> {
  const grouped: Record<string, DocumentRecord[]> = {};
  for (const entry of revisions) {
    const key = entry.region || "s3_us";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopDocuments(revisions: readonly DocumentRecord[], limit = 5): DocumentRecord[] {
  return [...revisions]
    .filter((entry) => isValidDocument(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(revisions: readonly DocumentRecord[], ratio = 0.9): number {
  const values = revisions
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function summarizeDocuments(revisions: readonly DocumentRecord[], options: { regionFactor?: boolean; tier?: string } = {}): DocumentSummary {
  const validRows = revisions.filter((entry) => isValidDocument(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "expired");
  const grossTotal = roundMetric(
    activeRows.reduce((sum, entry) => sum + computeBaseValue(entry), 0)
  );
  const adjustedTotal = roundMetric(
    activeRows.reduce((sum, entry) => {
      const base = computeBaseValue(entry);
      const mult = resolveTierMultiplier(options.tier ?? entry.tier);
      const rate = options.regionFactor === false ? 0 : resolveRegionRate(entry.region);
      return sum + base * mult * (1 + rate);
    }, 0)
  );

  return {
    count: validRows.length,
    activeCount: activeRows.length,
    grossTotal,
    adjustedTotal,
    warnings: revisions.length === 0 ? ["No records provided"] : [],
  };
}

export class DocumentService {
  private records: DocumentRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly DocumentRecord[] = [], defaultRegion: string = "s3_us") {
    this.records = initial.filter((entry) => isValidDocument(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: DocumentRecord): boolean {
    if (!isValidDocument(entry)) {
      return false;
    }
    const normalized = { ...entry, region: entry.region || this.defaultRegion };
    this.records.push(normalized);
    return true;
  }

  removeById(id: string): boolean {
    const before = this.records.length;
    this.records = this.records.filter((entry) => entry.id !== id);
    return this.records.length < before;
  }

  getActive(): DocumentRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "expired");
  }

  getSummary(): DocumentSummary {
    return summarizeDocuments(this.records);
  }
}
