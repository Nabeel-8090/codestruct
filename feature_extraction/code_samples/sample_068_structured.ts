export type SortDirection = "asc" | "desc";

export interface CursorToken {
  readonly id: string;
  readonly sortValue: string | number;
  readonly direction: SortDirection;
}

export interface PageQuery<T extends Record<string, unknown>, K extends keyof T> {
  readonly records: readonly T[];
  readonly idKey: keyof T;
  readonly sortKey: keyof T;
  readonly direction?: SortDirection;
  readonly limit: number;
  readonly cursor?: string | null;
  readonly fields?: readonly K[];
}

export interface PageResult<T> {
  readonly items: T[];
  readonly nextCursor: string | null;
  readonly previousCursor: string | null;
  readonly hasMore: boolean;
  readonly totalMatched: number;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export function encodeCursor(token: CursorToken): string {
  const json = JSON.stringify(token);
  const bytes = Array.from(json, (ch) =>
    ch.charCodeAt(0).toString(16).padStart(2, "0")
  ).join("");
  return bytes;
}

export function decodeCursor(raw: string): CursorToken {
  if (!raw || raw.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(raw)) {
    throw new Error("Malformed cursor token");
  }
  let json = "";
  for (let i = 0; i < raw.length; i += 2) {
    json += String.fromCharCode(parseInt(raw.slice(i, i + 2), 16));
  }
  const parsed = JSON.parse(json) as Partial<CursorToken>;
  if (
    typeof parsed.id !== "string" ||
    (typeof parsed.sortValue !== "string" && typeof parsed.sortValue !== "number") ||
    (parsed.direction !== "asc" && parsed.direction !== "desc")
  ) {
    throw new Error("Incomplete cursor payload");
  }
  return {
    id: parsed.id,
    sortValue: parsed.sortValue,
    direction: parsed.direction,
  };
}

function clampLimit(limit: number): number {
  if (!Number.isFinite(limit) || limit <= 0) {
    return DEFAULT_LIMIT;
  }
  return Math.min(Math.floor(limit), MAX_LIMIT);
}

function normalizeSortValue(value: unknown): string | number {
  if (typeof value === "number" || typeof value === "string") {
    return value;
  }
  if (value instanceof Date) {
    return value.getTime();
  }
  return String(value ?? "");
}

function compareRecords<T extends Record<string, unknown>>(
  a: T,
  b: T,
  sortKey: keyof T,
  idKey: keyof T,
  direction: SortDirection
): number {
  const left = normalizeSortValue(a[sortKey]);
  const right = normalizeSortValue(b[sortKey]);
  const sign = direction === "asc" ? 1 : -1;

  if (left < right) return -1 * sign;
  if (left > right) return 1 * sign;

  const leftId = String(a[idKey]);
  const rightId = String(b[idKey]);
  return leftId.localeCompare(rightId) * sign;
}

function isAfterCursor<T extends Record<string, unknown>>(
  record: T,
  token: CursorToken,
  sortKey: keyof T,
  idKey: keyof T,
  direction: SortDirection
): boolean {
  const sortVal = normalizeSortValue(record[sortKey]);
  const recId = String(record[idKey]);
  if (direction === "asc") {
    if (sortVal > token.sortValue) return true;
    if (sortVal < token.sortValue) return false;
    return recId.localeCompare(token.id) > 0;
  }
  if (sortVal < token.sortValue) return true;
  if (sortVal > token.sortValue) return false;
  return recId.localeCompare(token.id) < 0;
}

export function projectFields<T extends Record<string, unknown>, K extends keyof T>(
  record: T,
  fields?: readonly K[]
): Pick<T, K> | T {
  if (!fields || fields.length === 0) {
    return { ...record };
  }
  const projected = {} as Pick<T, K>;
  for (const field of fields) {
    if (Object.prototype.hasOwnProperty.call(record, field)) {
      projected[field] = record[field];
    }
  }
  return projected;
}

function buildCursorFromRecord<T extends Record<string, unknown>>(
  record: T,
  idKey: keyof T,
  sortKey: keyof T,
  direction: SortDirection
): string {
  return encodeCursor({
    id: String(record[idKey]),
    sortValue: normalizeSortValue(record[sortKey]),
    direction,
  });
}

export function paginateAndProject<
  T extends Record<string, unknown>,
  K extends keyof T = keyof T
>(query: PageQuery<T, K>): PageResult<Pick<T, K> | T> {
  const direction: SortDirection = query.direction ?? "asc";
  const limit = clampLimit(query.limit);
  const sorted = [...query.records].sort((a, b) =>
    compareRecords(a, b, query.sortKey, query.idKey, direction)
  );

  const token = query.cursor ? decodeCursor(query.cursor) : null;
  const filtered = token
    ? sorted.filter((rec) =>
        isAfterCursor(rec, token, query.sortKey, query.idKey, direction)
      )
    : sorted;

  const pageSlice = filtered.slice(0, limit);
  const hasMore = filtered.length > limit;
  const lastRecord = pageSlice[pageSlice.length - 1];
  const firstRecord = pageSlice[0];

  return {
    items: pageSlice.map((rec) => projectFields(rec, query.fields)),
    nextCursor:
      hasMore && lastRecord
        ? buildCursorFromRecord(lastRecord, query.idKey, query.sortKey, direction)
        : null,
    previousCursor:
      token && firstRecord
        ? buildCursorFromRecord(firstRecord, query.idKey, query.sortKey, direction)
        : null,
    hasMore,
    totalMatched: sorted.length,
  };
}
