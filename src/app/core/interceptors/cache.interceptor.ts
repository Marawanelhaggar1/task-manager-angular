import { HttpInterceptorFn, HttpResponse } from "@angular/common/http";
import { HttpEvent, HttpHandlerFn, HttpRequest } from "@angular/common/http";
import { Observable, of, tap } from "rxjs";

const CACHE_TTL_MS = 30_000;
const responseCache = new Map<
  string,
  { expiresAt: number; response: HttpResponse<unknown> }
>();

let cacheGeneration = 0;

/** Discards task reads and prevents in-flight responses from repopulating them. */
export function invalidateTaskCache(): void {
  cacheGeneration++;
  for (const key of responseCache.keys()) {
    if (key.includes("/api/tasks") || key.includes("/api/statistics")) {
      responseCache.delete(key);
    }
  }
}

/** Short-lived GET cache; all mutations invalidate the matching API collection. */
export const cacheInterceptor: HttpInterceptorFn = (request, next) => {
  const key = `${request.method}:${request.urlWithParams}`;
  const generation = cacheGeneration;
  if (request.method === "GET") {
    const cached = responseCache.get(key);
    if (cached && cached.expiresAt > Date.now())
      return of(cached.response.clone());
  }

  return next(request).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) {
        if (request.method === "GET") {
          if (generation !== cacheGeneration) return;
          responseCache.set(key, {
            response: event.clone(),
            expiresAt: Date.now() + CACHE_TTL_MS,
          });
        } else {
          invalidateTaskCache();
        }
      }
    }),
  );
};
