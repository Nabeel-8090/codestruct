export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type RouteParams = Record<string, string>;
export type QueryParams = Record<string, string | undefined>;
export type HeadersMap = Record<string, string>;

export interface HttpRequest<TBody = unknown> {
  method: HttpMethod;
  path: string;
  headers: HeadersMap;
  query: QueryParams;
  params: RouteParams;
  body: TBody;
}

export interface HttpResponse<TData = unknown> {
  status: number;
  headers: HeadersMap;
  body: TData;
}

export type RouteHandler<TBody = unknown, TData = unknown> = (
  req: HttpRequest<TBody>,
) => Promise<HttpResponse<TData>> | HttpResponse<TData>;

export type NextFn = () => Promise<HttpResponse>;

export type Middleware = (
  req: HttpRequest,
  next: NextFn,
) => Promise<HttpResponse>;

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

interface CompiledRoute {
  method: HttpMethod;
  segments: string[];
  handler: RouteHandler<any, any>;
}

function splitPath(rawPath: string): string[] {
  const pathOnly = rawPath.split('?')[0] ?? '';
  return pathOnly.split('/').filter((segment) => segment.length > 0);
}

function matchRoute(
  patternSegments: string[],
  requestSegments: string[],
): RouteParams | null {
  if (patternSegments.length !== requestSegments.length) {
    return null;
  }

  const params: RouteParams = {};
  for (let i = 0; i < patternSegments.length; i += 1) {
    const patternSeg = patternSegments[i];
    const actualSeg = requestSegments[i];
    if (patternSeg.startsWith(':')) {
      params[patternSeg.slice(1)] = decodeURIComponent(actualSeg);
    } else if (patternSeg !== actualSeg) {
      return null;
    }
  }
  return params;
}

function mapErrorToResponse(error: unknown): HttpResponse {
  if (error instanceof HttpError) {
    return {
      status: error.status,
      headers: { 'content-type': 'application/json' },
      body: { error: error.code, message: error.message },
    };
  }
  const message = error instanceof Error ? error.message : 'Unexpected server failure';
  return {
    status: 500,
    headers: { 'content-type': 'application/json' },
    body: { error: 'INTERNAL_ERROR', message },
  };
}

export class TypedRouter {
  private readonly routes: CompiledRoute[] = [];
  private readonly middlewares: Middleware[] = [];

  use(middleware: Middleware): this {
    this.middlewares.push(middleware);
    return this;
  }

  register<TBody = unknown, TData = unknown>(
    method: HttpMethod,
    pattern: string,
    handler: RouteHandler<TBody, TData>,
  ): this {
    this.routes.push({
      method,
      segments: splitPath(pattern),
      handler,
    });
    return this;
  }

  get<TData = unknown>(pattern: string, handler: RouteHandler<never, TData>): this {
    return this.register('GET', pattern, handler);
  }

  post<TBody = unknown, TData = unknown>(
    pattern: string,
    handler: RouteHandler<TBody, TData>,
  ): this {
    return this.register('POST', pattern, handler);
  }

  async dispatch(
    method: HttpMethod,
    rawUrl: string,
    headers: HeadersMap = {},
    body: unknown = undefined,
    query: QueryParams = {},
  ): Promise<HttpResponse> {
    const requestSegments = splitPath(rawUrl);
    const matched = this.findMatch(method, requestSegments);
    const request: HttpRequest = {
      method,
      path: rawUrl.split('?')[0] ?? rawUrl,
      headers,
      query,
      params: matched?.params ?? {},
      body,
    };

    const terminalHandler: NextFn = async () => {
      if (!matched) {
        throw new HttpError(404, 'ROUTE_NOT_FOUND', `No route for ${method} ${request.path}`);
      }
      return matched.route.handler(request);
    };

    const pipeline = this.middlewares.reduceRight<NextFn>(
      (next, mw) => () => mw(request, next),
      terminalHandler,
    );

    try {
      return await pipeline();
    } catch (err) {
      return mapErrorToResponse(err);
    }
  }

  private findMatch(method: HttpMethod, requestSegments: string[]): { route: CompiledRoute; params: RouteParams } | null {
    for (const route of this.routes) {
      if (route.method !== method) continue;
      const params = matchRoute(route.segments, requestSegments);
      if (params !== null) return { route, params };
    }
    return null;
  }
}
