import dayjs from "dayjs";
import lodash from "lodash";

const TIER_MULTIPLIERS = {
  audit: 1.0,
  verified: 0.92,
  cohort: 0.85,
};

const REGION_SURCHARGE = {
  cs: 0.04,
  math: 0.08,
  design: 0.06,
  data: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidCourse(moduleItem) {
  if (!moduleItem || !moduleItem.id) {
    return false;
  }
  return moduleItem.creditValue >= 0 && moduleItem.lessonsDone > 0;
}

export function computeBaseValue(moduleItem) {
  if (!isValidCourse(moduleItem)) {
    return 0;
  }
  return roundMetric(moduleItem.creditValue * moduleItem.lessonsDone);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveCourses(moduleItems) {
  return moduleItems.filter((entry) => entry.active && entry.status !== "dropped");
}

export function collectCourseWarnings(moduleItems) {
  const warnings = [];
  for (const entry of moduleItems) {
    if (!isValidCourse(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.lessonsDone > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(moduleItem) {
  const base = computeBaseValue(moduleItem);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(moduleItem.tier);
  const surcharge = discounted * resolveRegionRate(moduleItem.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(moduleItems) {
  const grouped = {};
  for (const entry of moduleItems) {
    const key = entry.region || "cs";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopCourses(moduleItems, limit = 5) {
  return [...moduleItems]
    .filter((entry) => isValidCourse(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(moduleItems, ratio = 0.9) {
  const values = moduleItems
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function summarizeCourses(moduleItems, options = {}) {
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

export class CourseService {
  
  

  constructor(initial = [], defaultRegion = "cs") {
    this.records = initial.filter((entry) => isValidCourse(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidCourse(entry)) {
      return false;
    }
    const normalized = { ...entry, region: entry.region || this.defaultRegion };
    this.records.push(normalized);
    return true;
  }

  removeById(id) {
    const before = this.records.length;
    this.records = this.records.filter((entry) => entry.id !== id);
    return this.records.length < before;
  }

  getActive() {
    return this.records.filter((entry) => entry.active && entry.status !== "dropped");
  }

  getSummary() {
    return summarizeCourses(this.records);
  }
}
