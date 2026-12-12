export interface MonolithicRequestContext {
  method: string;
  url: string;
  headers: Record<string, any>;
  body?: any;
  query?: Record<string, any>;
  params?: Record<string, any>;
  userId?: string;
  roles?: string[];
  traceId?: string;
  startTime?: number;
  retries?: number;
  cacheHit?: boolean;
  rawError?: any;
}

export class LegacyApiRouter {
  public routeTable: Array<any> = [];
  public beforeHooks: Array<(ctx: any, next: any) => Promise<any>> = [];
  public errorMode: string = 'json';

  public addRoute(method: string, pattern: string, fn: any, requiresAuth?: boolean, roles?: string[]) {
    this.routeTable.push({
      method: method.toUpperCase(),
      pattern,
      fn,
      requiresAuth: Boolean(requiresAuth),
      roles: roles || [],
    });
  }

  public addMiddleware(fn: (ctx: any, next: any) => Promise<any>) {
    this.beforeHooks.push(fn);
  }

  public async handleIncoming(
    method: string,
    url: string,
    headers: any,
    body: any,
    query: any,
    authToken: string | null,
    traceId: string,
    skipMiddleware: boolean,
  ): Promise<any> {
    const ctx: MonolithicRequestContext = {
      method: method.toUpperCase(),
      url,
      headers: headers || {},
      body,
      query: query || {},
      params: {},
      traceId,
      startTime: Date.now(),
    };

    try {
      let chosenRoute: any = null;
      const normalizedUrl = url.split('?')[0];
      const urlParts = normalizedUrl.split('/').filter((x) => x.length > 0);

      for (let i = 0; i < this.routeTable.length; i++) {
        const entry = this.routeTable[i];
        if (entry.method === ctx.method) {
          const patParts = entry.pattern.split('/').filter((x: string) => x.length > 0);
          if (patParts.length === urlParts.length) {
            let ok = true;
            const tempParams: any = {};
            for (let j = 0; j < patParts.length; j++) {
              if (patParts[j].charAt(0) === ':') {
                tempParams[patParts[j].substring(1)] = decodeURIComponent(urlParts[j]);
              } else if (patParts[j] !== urlParts[j]) {
                ok = false;
                break;
              }
            }
            if (ok) {
              chosenRoute = entry;
              ctx.params = tempParams;
              break;
            }
          }
        }
      }

      if (!skipMiddleware && this.beforeHooks.length > 0) {
        let idx = -1;
        const step = async (pos: number): Promise<any> => {
          if (pos <= idx) {
            throw new Error('Duplicate next call');
          }
          idx = pos;
          if (pos < this.beforeHooks.length) {
            return await this.beforeHooks[pos](ctx, () => step(pos + 1));
          }
          if (!chosenRoute) {
            return { status: 404, headers: { 'content-type': 'application/json' }, body: { error: 'NOT_FOUND' } };
          }
          if (chosenRoute.requiresAuth) {
            if (!authToken || !authToken.startsWith('Bearer ')) {
              return { status: 401, headers: { 'content-type': 'application/json' }, body: { error: 'UNAUTHORIZED' } };
            }
            ctx.userId = authToken.slice(7);
          }
          if (chosenRoute.roles && chosenRoute.roles.length > 0) {
            const userRoles = ctx.roles || [];
            let allowed = false;
            for (let r = 0; r < chosenRoute.roles.length; r++) {
              if (userRoles.indexOf(chosenRoute.roles[r]) !== -1) {
                allowed = true;
                break;
              }
            }
            if (!allowed) {
              return { status: 403, headers: { 'content-type': 'application/json' }, body: { error: 'FORBIDDEN' } };
            }
          }
          return await chosenRoute.fn(ctx);
        };
        return await step(0);
      } else {
        if (!chosenRoute) {
          return { status: 404, headers: { 'content-type': 'application/json' }, body: { error: 'NOT_FOUND' } };
        }
        if (chosenRoute.requiresAuth && (!authToken || !authToken.startsWith('Bearer '))) {
          return { status: 401, headers: { 'content-type': 'application/json' }, body: { error: 'UNAUTHORIZED' } };
        }
        return await chosenRoute.fn(ctx);
      }
    } catch (err: any) {
      ctx.rawError = err;
      if (err && typeof err.status === 'number') {
        if (this.errorMode === 'text') {
          return { status: err.status, headers: { 'content-type': 'text/plain' }, body: String(err.message) };
        }
        return {
          status: err.status,
          headers: { 'content-type': 'application/json' },
          body: { error: err.code || 'APP_ERROR', message: err.message, traceId: ctx.traceId },
        };
      }
      if (this.errorMode === 'text') {
        return { status: 500, headers: { 'content-type': 'text/plain' }, body: 'Internal server error' };
      }
      return {
        status: 500,
        headers: { 'content-type': 'application/json' },
        body: { error: 'INTERNAL_ERROR', message: err?.message || 'Unknown failure', traceId: ctx.traceId },
      };
    }
  }
}
