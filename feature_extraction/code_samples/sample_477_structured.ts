import dayjs from "dayjs";
import lodash from "lodash";

export type CourseStatus = "enrolled" | "in_progress" | "completed" | "dropped";
export type CourseTier = "audit" | "verified" | "cohort";

export interface CourseRecord {
  id: string;
  label: string;
  creditValue: number;
  lessonsDone: number;
  region: string;
  tier: CourseTier;
  status: CourseStatus;
  active: boolean;
  priority?: number;
}

export interface CourseSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  audit: 1.0,
  verified: 0.92,
  cohort: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  cs: 0.04,
  math: 0.08,
  design: 0.06,
  data: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidCourse(moduleItem: CourseRecord): boolean {
  if (!moduleItem || !moduleItem.id) {
    return false;
  }
  return moduleItem.creditValue >= 0 && moduleItem.lessonsDone > 0;
}

export function computeBaseValue(moduleItem: CourseRecord): number {
  if (!isValidCourse(moduleItem)) {
    return 0;
  }
  return roundMetric(moduleItem.creditValue * moduleItem.lessonsDone);
}

export function resolveTierMultiplier(tier: CourseTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function summarizeCourses(moduleItems: readonly CourseRecord[], options: { regionFactor?: boolean; tier?: string } = {}): CourseSummary {
  const validRows = moduleItems.filter((entry) => isValidCourse(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "dropped");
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
    warnings: moduleItems.length === 0 ? ["No records provided"] : [],
  };
}
