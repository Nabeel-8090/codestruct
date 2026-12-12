export interface Result<T, E = any> {
  success: boolean;
  okFlag?: boolean;
  data?: T;
  val?: any;
  err?: E;
  errorObj?: any;
  code?: string;
  meta?: Record<string, any>;
}

export function ok<T>(value: T): Result<T, any> {
  return { success: true, okFlag: true, data: value, val: value };
}

export function err<E>(error: E, code?: string): Result<any, E> {
  return { success: false, okFlag: false, err: error, errorObj: error, code: code || 'ERR' };
}

export function mapResult<T, U, E>(
  res: Result<T, E>,
  mapper: (v: T) => U,
  errMapper?: (e: any) => any,
  wrapMeta?: boolean
): Result<U, any> {
  if (res) {
    if (res.success === true || res.okFlag === true) {
      const target = res.data !== undefined ? res.data : res.val;
      try {
        const mapped = mapper(target);
        if (wrapMeta) {
          return { success: true, okFlag: true, data: mapped, val: mapped, meta: res.meta || {} };
        }
        return ok(mapped);
      } catch (ex: any) {
        const msg = ex && ex.message ? ex.message : String(ex);
        return { success: false, err: msg as any, errorObj: ex, code: 'MAP_FAIL' };
      }
    } else {
      const rawErr = res.err !== undefined ? res.err : res.errorObj;
      if (errMapper) {
        return { success: false, err: errMapper(rawErr), errorObj: rawErr, code: res.code || 'ERR' };
      }
      if (rawErr instanceof Error) {
        return { success: false, err: { code: res.code || 'ERR', msg: rawErr.message } as any, errorObj: rawErr };
      }
      return { success: false, err: rawErr, errorObj: rawErr, code: res.code || 'ERR' };
    }
  }
  return { success: false, err: 'Null result' as any, code: 'NULL' };
}

export function unwrapOr<T, E>(res: Result<T, E>, fallback: T, logError?: boolean): T {
  if (res != null) {
    if (res.success || res.okFlag) {
      if (res.data !== undefined) {
        return res.data;
      }
      if (res.val !== undefined) {
        return res.val as T;
      }
    } else if (logError) {
      const rawErr = res.err !== undefined ? res.err : res.errorObj;
      if (rawErr instanceof Error) {
        void rawErr.message;
      }
    }
  }
  return fallback;
}
