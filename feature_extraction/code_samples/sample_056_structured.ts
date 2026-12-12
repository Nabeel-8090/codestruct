export type PlainObject = Record<string, unknown>;
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends PlainObject ? DeepPartial<T[K]> : T[K];
};
export type ArrayMergeStrategy = 'replace' | 'concat' | 'unique';

export interface MergeOptions {
  arrayStrategy?: ArrayMergeStrategy;
  ignoreUndefined?: boolean;
}

export function isPlainObject(value: unknown): value is PlainObject {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function mergeArrays(target: unknown[], source: unknown[], strategy: ArrayMergeStrategy): unknown[] {
  if (strategy === 'replace') return [...source];
  if (strategy === 'concat') return [...target, ...source];
  const seen = new Set<unknown>(target);
  return [...target, ...source.filter((item) => !seen.has(item) && Boolean(seen.add(item)))];
}

export function deepMerge<T extends PlainObject>(
  target: T,
  source: DeepPartial<T>,
  options: MergeOptions = {},
): T {
  const strategy = options.arrayStrategy ?? 'replace';
  const ignoreUndefined = options.ignoreUndefined ?? true;
  const output: PlainObject = { ...target };

  for (const key of Object.keys(source)) {
    const incoming = (source as PlainObject)[key];
    if (incoming === undefined && ignoreUndefined) continue;
    const existing = output[key];
    if (Array.isArray(existing) && Array.isArray(incoming)) {
      output[key] = mergeArrays(existing, incoming, strategy);
    } else if (isPlainObject(existing) && isPlainObject(incoming)) {
      output[key] = deepMerge(existing, incoming, options);
    } else {
      output[key] = incoming;
    }
  }
  return output as T;
}

export function updateAtPath<T extends PlainObject>(
  root: T,
  path: readonly string[],
  updater: (current: unknown) => unknown,
): T {
  if (path.length === 0) return updater(root) as T;
  const [head, ...tail] = path;
  const currentChild = root[head];
  const nextChild =
    tail.length === 0
      ? updater(currentChild)
      : updateAtPath(isPlainObject(currentChild) ? currentChild : {}, tail, updater);
  return { ...root, [head]: nextChild };
}
