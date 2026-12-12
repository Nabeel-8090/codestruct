export type Ok<T> = {
  readonly kind: 'ok';
  readonly value: T;
};

export type Err<E> = {
  readonly kind: 'err';
  readonly error: E;
};

export type Result<T, E> = Ok<T> | Err<E>;

export type Option<T> = { readonly kind: 'some'; readonly value: T } | { readonly kind: 'none' };

export interface AppError {
  readonly code: string;
  readonly message: string;
  readonly cause?: unknown;
}

export const ok = <T>(value: T): Ok<T> => ({ kind: 'ok', value });

export const err = <E>(error: E): Err<E> => ({ kind: 'err', error });

export const some = <T>(value: T): Option<T> => ({ kind: 'some', value });

export const none = <T = never>(): Option<T> => ({ kind: 'none' });

export function isOk<T, E>(result: Result<T, E>): result is Ok<T> {
  return result.kind === 'ok';
}

export function mapResult<T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E> {
  return isOk(result) ? ok(fn(result.value)) : result;
}

export function flatMapResult<T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => Result<U, E>
): Result<U, E> {
  return isOk(result) ? fn(result.value) : result;
}

export function mapError<T, E, F>(result: Result<T, E>, fn: (error: E) => F): Result<T, F> {
  return isOk(result) ? result : err(fn(result.error));
}

export function unwrapOr<T, E>(result: Result<T, E>, fallback: T): T {
  return isOk(result) ? result.value : fallback;
}

export function toAppError(raw: unknown, code = 'UNEXPECTED_ERROR'): AppError {
  if (raw instanceof Error) {
    return { code, message: raw.message, cause: raw };
  }
  return { code, message: typeof raw === 'string' ? raw : 'Unknown failure', cause: raw };
}

export function tryCatch<T>(fn: () => T, code?: string): Result<T, AppError> {
  try {
    return ok(fn());
  } catch (caught) {
    return err(toAppError(caught, code));
  }
}
