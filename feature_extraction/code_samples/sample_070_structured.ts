export type MigrationDirection = "up" | "down";

export type ScalarTargetType = "string" | "number" | "boolean" | "iso_date";

export type FieldTransformRule =
  | { readonly type: "rename"; readonly from: string; readonly to: string }
  | { readonly type: "cast"; readonly field: string; readonly targetType: ScalarTargetType }
  | { readonly type: "default"; readonly field: string; readonly value: unknown }
  | { readonly type: "drop"; readonly field: string }
  | {
      readonly type: "compute";
      readonly targetField: string;
      readonly sourceFields: readonly string[];
      readonly separator?: string;
    };

export interface MigrationStepDefinition {
  readonly version: number;
  readonly name: string;
  readonly upRules: readonly FieldTransformRule[];
  readonly downRules: readonly FieldTransformRule[];
  readonly requiredFields?: readonly string[];
}

export interface MigrationStep extends MigrationStepDefinition {
  readonly checksum: string;
}

export interface MigrationHistoryRecord {
  readonly version: number;
  readonly name: string;
  readonly checksum: string;
  readonly appliedAtIso: string;
}

export type DataRecord = Record<string, unknown>;

export interface RecordMigrationError {
  readonly recordIndex: number;
  readonly stepVersion: number;
  readonly message: string;
}

export interface MigrationExecutionOptions {
  readonly stopOnRecordError?: boolean;
  readonly verifyChecksums?: boolean;
}

export interface BatchMigrationReport {
  readonly fromVersion: number;
  readonly toVersion: number;
  readonly direction: MigrationDirection;
  readonly stepsApplied: readonly number[];
  readonly recordsProcessed: number;
  readonly recordsFailed: number;
  readonly errors: readonly RecordMigrationError[];
  readonly records: readonly DataRecord[];
}

function stableStringifyRule(rule: FieldTransformRule): string {
  switch (rule.type) {
    case "rename":
      return `rename:${rule.from}->${rule.to}`;
    case "cast":
      return `cast:${rule.field}:${rule.targetType}`;
    case "default":
      return `default:${rule.field}=${JSON.stringify(rule.value)}`;
    case "drop":
      return `drop:${rule.field}`;
    case "compute":
      return `compute:${rule.targetField}=[${rule.sourceFields.join(",")}]:${rule.separator ?? " "}`;
  }
}

export function computeStepChecksum(step: MigrationStepDefinition): string {
  const canonical = [
    `v=${step.version}`,
    `name=${step.name}`,
    `up=${step.upRules.map(stableStringifyRule).join("|")}`,
    `down=${step.downRules.map(stableStringifyRule).join("|")}`,
    `req=${(step.requiredFields ?? []).slice().sort().join(",")}`,
  ].join(";");

  let hash = 0x811c9dc5;
  for (let i = 0; i < canonical.length; i += 1) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function castScalarValue(value: unknown, targetType: ScalarTargetType): unknown {
  if (value === null || value === undefined) {
    return value;
  }
  switch (targetType) {
    case "string":
      return String(value);
    case "number": {
      const parsed = typeof value === "number" ? value : Number(value);
      if (!Number.isFinite(parsed)) {
        throw new Error(`Cannot cast value "${String(value)}" to number`);
      }
      return parsed;
    }
    case "boolean": {
      if (typeof value === "boolean") return value;
      if (value === "true" || value === 1 || value === "1") return true;
      if (value === "false" || value === 0 || value === "0") return false;
      throw new Error(`Cannot cast value "${String(value)}" to boolean`);
    }
    case "iso_date": {
      const date = value instanceof Date ? value : new Date(String(value));
      if (Number.isNaN(date.getTime())) {
        throw new Error(`Cannot cast value "${String(value)}" to iso_date`);
      }
      return date.toISOString();
    }
  }
}

function applySingleRule(record: DataRecord, rule: FieldTransformRule): DataRecord {
  const next: DataRecord = { ...record };
  switch (rule.type) {
    case "rename": {
      if (Object.prototype.hasOwnProperty.call(next, rule.from)) {
        next[rule.to] = next[rule.from];
        delete next[rule.from];
      }
      return next;
    }
    case "cast": {
      if (Object.prototype.hasOwnProperty.call(next, rule.field)) {
        next[rule.field] = castScalarValue(next[rule.field], rule.targetType);
      }
      return next;
    }
    case "default": {
      if (next[rule.field] === undefined || next[rule.field] === null) {
        next[rule.field] = rule.value;
      }
      return next;
    }
    case "drop": {
      delete next[rule.field];
      return next;
    }
    case "compute": {
      const parts = rule.sourceFields
        .map((field) => next[field])
        .filter((val) => val !== undefined && val !== null && String(val).length > 0)
        .map((val) => String(val));
      next[rule.targetField] = parts.join(rule.separator ?? " ");
      return next;
    }
  }
}

function validateRequiredFields(
  record: DataRecord,
  requiredFields?: readonly string[]
): void {
  if (!requiredFields || requiredFields.length === 0) {
    return;
  }
  for (const field of requiredFields) {
    const val = record[field];
    if (val === undefined || val === null || val === "") {
      throw new Error(`Missing required field "${field}" after migration`);
    }
  }
}

export function transformRecordForStep(
  record: DataRecord,
  step: MigrationStep,
  direction: MigrationDirection
): DataRecord {
  const rules = direction === "up" ? step.upRules : step.downRules;
  let current: DataRecord = { ...record };
  for (const rule of rules) {
    current = applySingleRule(current, rule);
  }
  if (direction === "up") {
    validateRequiredFields(current, step.requiredFields);
  }
  return current;
}

export class SchemaMigrationRunner {
  private readonly steps = new Map<number, MigrationStep>();

  registerStep(step: MigrationStep): void {
    if (!Number.isInteger(step.version) || step.version <= 0) {
      throw new Error(`Migration version must be a positive integer: ${step.version}`);
    }
    if (this.steps.has(step.version)) {
      throw new Error(`Duplicate migration version: ${step.version}`);
    }
    const expected = computeStepChecksum(step);
    if (step.checksum !== expected) {
      throw new Error(
        `Checksum mismatch registering version ${step.version}: expected ${expected}, got ${step.checksum}`
      );
    }
    this.steps.set(step.version, step);
  }

  registerDefinition(definition: MigrationStepDefinition): MigrationStep {
    const step: MigrationStep = {
      ...definition,
      checksum: computeStepChecksum(definition),
    };
    this.registerStep(step);
    return step;
  }

  verifyHistory(history: readonly MigrationHistoryRecord[]): void {
    for (const entry of history) {
      const step = this.steps.get(entry.version);
      if (!step) {
        throw new Error(`History references unknown migration version ${entry.version}`);
      }
      if (step.checksum !== entry.checksum) {
        throw new Error(
          `Migration checksum drift detected at version ${entry.version} (${step.name})`
        );
      }
    }
  }

  planSteps(
    fromVersion: number,
    toVersion: number
  ): { readonly direction: MigrationDirection; readonly steps: readonly MigrationStep[] } {
    if (fromVersion === toVersion) {
      return { direction: "up", steps: [] };
    }
    const direction: MigrationDirection = toVersion > fromVersion ? "up" : "down";
    const planned: MigrationStep[] = [];

    if (direction === "up") {
      for (let v = fromVersion + 1; v <= toVersion; v += 1) {
        const step = this.requireStep(v);
        planned.push(step);
      }
    } else {
      for (let v = fromVersion; v > toVersion; v -= 1) {
        const step = this.requireStep(v);
        planned.push(step);
      }
    }
    return { direction, steps: planned };
  }

  migrateBatch(
    records: readonly DataRecord[],
    fromVersion: number,
    toVersion: number,
    history: readonly MigrationHistoryRecord[],
    options: MigrationExecutionOptions = {}
  ): BatchMigrationReport {
    if (options.verifyChecksums !== false) {
      this.verifyHistory(history);
    }
    const { direction, steps } = this.planSteps(fromVersion, toVersion);
    const transformed: DataRecord[] = [];
    const errors: RecordMigrationError[] = [];

    for (let index = 0; index < records.length; index += 1) {
      const result = this.applyStepsToRecord(records[index], index, steps, direction);
      if (result.error) {
        errors.push(result.error);
        if (options.stopOnRecordError) {
          throw new Error(
            `Record ${index} failed at version ${result.error.stepVersion}: ${result.error.message}`
          );
        }
      } else if (result.record) {
        transformed.push(result.record);
      }
    }

    return {
      fromVersion,
      toVersion,
      direction,
      stepsApplied: steps.map((s) => s.version),
      recordsProcessed: transformed.length,
      recordsFailed: errors.length,
      errors,
      records: transformed,
    };
  }

  private applyStepsToRecord(
    record: DataRecord,
    recordIndex: number,
    steps: readonly MigrationStep[],
    direction: MigrationDirection
  ): { readonly record?: DataRecord; readonly error?: RecordMigrationError } {
    let current: DataRecord = { ...record };
    for (const step of steps) {
      try {
        current = transformRecordForStep(current, step, direction);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return {
          error: {
            recordIndex,
            stepVersion: step.version,
            message,
          },
        };
      }
    }
    return { record: current };
  }

  private requireStep(version: number): MigrationStep {
    const step = this.steps.get(version);
    if (!step) {
      throw new Error(`Missing migration step for version ${version}`);
    }
    return step;
  }
}
