export interface FieldIssue {
  path: string;
  code: string;
  message: string;
}

export type ValidationResult<T> =
  | { valid: true; value: T; issues: [] }
  | { valid: false; issues: FieldIssue[] };

export interface Refinement<T> {
  code: string;
  message: string;
  predicate: (value: T) => boolean;
}

export interface Validator<T> {
  parse(input: unknown, path?: string): ValidationResult<T>;
  refine(predicate: (value: T) => boolean, message: string, code?: string): Validator<T>;
}

function fail(path: string, code: string, message: string): ValidationResult<never> {
  return { valid: false, issues: [{ path, code, message }] };
}

function ok<T>(value: T): ValidationResult<T> {
  return { valid: true, value, issues: [] };
}

abstract class BaseValidator<T> implements Validator<T> {
  protected readonly refinements: Refinement<T>[] = [];

  refine(predicate: (value: T) => boolean, message: string, code = 'CUSTOM_RULE'): this {
    this.refinements.push({ code, message, predicate });
    return this;
  }

  parse(input: unknown, path = '$'): ValidationResult<T> {
    const baseResult = this.validateCore(input, path);
    if (!baseResult.valid) return baseResult;
    const issues = this.refinements
      .filter((rule) => !rule.predicate(baseResult.value))
      .map((rule) => ({ path, code: rule.code, message: rule.message }));
    return issues.length > 0 ? { valid: false, issues } : baseResult;
  }

  protected abstract validateCore(input: unknown, path: string): ValidationResult<T>;
}

export class StringValidator extends BaseValidator<string> {
  private minLen?: number;
  private maxLen?: number;
  private pattern?: RegExp;
  private shouldTrim = false;

  trim(): this { this.shouldTrim = true; return this; }
  min(length: number): this { this.minLen = length; return this; }
  max(length: number): this { this.maxLen = length; return this; }
  matches(regex: RegExp): this { this.pattern = regex; return this; }

  protected validateCore(input: unknown, path: string): ValidationResult<string> {
    if (typeof input !== 'string') return fail(path, 'TYPE_STRING', 'Expected a string value');
    const normalized = this.shouldTrim ? input.trim() : input;
    if (this.minLen !== undefined && normalized.length < this.minLen) {
      return fail(path, 'MIN_LENGTH', `Minimum length is ${this.minLen}`);
    }
    if (this.maxLen !== undefined && normalized.length > this.maxLen) {
      return fail(path, 'MAX_LENGTH', `Maximum length is ${this.maxLen}`);
    }
    if (this.pattern && !this.pattern.test(normalized)) {
      return fail(path, 'PATTERN_MISMATCH', 'Value does not match required pattern');
    }
    return ok(normalized);
  }
}

export class NumberValidator extends BaseValidator<number> {
  private minVal?: number;
  private maxVal?: number;
  private integerOnly = false;

  min(value: number): this { this.minVal = value; return this; }
  max(value: number): this { this.maxVal = value; return this; }
  integer(): this { this.integerOnly = true; return this; }

  protected validateCore(input: unknown, path: string): ValidationResult<number> {
    if (typeof input !== 'number' || Number.isNaN(input)) {
      return fail(path, 'TYPE_NUMBER', 'Expected a valid number');
    }
    if (this.integerOnly && !Number.isInteger(input)) {
      return fail(path, 'INTEGER_REQUIRED', 'Expected an integer');
    }
    if (this.minVal !== undefined && input < this.minVal) {
      return fail(path, 'MIN_VALUE', `Value must be at least ${this.minVal}`);
    }
    if (this.maxVal !== undefined && input > this.maxVal) {
      return fail(path, 'MAX_VALUE', `Value must be at most ${this.maxVal}`);
    }
    return ok(input);
  }
}

export class ArrayValidator<TItem> extends BaseValidator<TItem[]> {
  private minItems?: number;
  private maxItems?: number;

  constructor(private readonly itemValidator: Validator<TItem>) {
    super();
  }

  min(count: number): this { this.minItems = count; return this; }
  max(count: number): this { this.maxItems = count; return this; }

  protected validateCore(input: unknown, path: string): ValidationResult<TItem[]> {
    if (!Array.isArray(input)) return fail(path, 'TYPE_ARRAY', 'Expected an array');
    if (this.minItems !== undefined && input.length < this.minItems) {
      return fail(path, 'MIN_ITEMS', `Expected at least ${this.minItems} items`);
    }
    if (this.maxItems !== undefined && input.length > this.maxItems) {
      return fail(path, 'MAX_ITEMS', `Expected at most ${this.maxItems} items`);
    }
    const parsedItems: TItem[] = [];
    const issues: FieldIssue[] = [];
    input.forEach((item, index) => {
      const res = this.itemValidator.parse(item, `${path}[${index}]`);
      if (res.valid) parsedItems.push(res.value);
      else issues.push(...res.issues);
    });
    return issues.length > 0 ? { valid: false, issues } : ok(parsedItems);
  }
}

type InferShape<TShape extends Record<string, Validator<any>>> = {
  [K in keyof TShape]: TShape[K] extends Validator<infer U> ? U : never;
};

export class ObjectValidator<TShape extends Record<string, Validator<any>>> extends BaseValidator<InferShape<TShape>> {
  constructor(private readonly shape: TShape) {
    super();
  }

  protected validateCore(input: unknown, path: string): ValidationResult<InferShape<TShape>> {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) {
      return fail(path, 'TYPE_OBJECT', 'Expected a plain object');
    }
    const record = input as Record<string, unknown>;
    const output: Record<string, unknown> = {};
    const issues: FieldIssue[] = [];
    for (const key of Object.keys(this.shape)) {
      const res = this.shape[key].parse(record[key], `${path}.${key}`);
      if (res.valid) output[key] = res.value;
      else issues.push(...res.issues);
    }
    return issues.length > 0 ? { valid: false, issues } : ok(output as InferShape<TShape>);
  }
}

export const v = {
  string: () => new StringValidator(),
  number: () => new NumberValidator(),
  array: <T>(item: Validator<T>) => new ArrayValidator(item),
  object: <TShape extends Record<string, Validator<any>>>(shape: TShape) => new ObjectValidator(shape),
};
