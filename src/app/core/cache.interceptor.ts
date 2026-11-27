import { HttpInterceptorFn, HttpResponse } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { HttpEvent, HttpHandlerFn, HttpRequest } from "@angular/common/http";
import { Observable, of, tap } from "rxjs";

const CACHE_TTL_MS = 30_000;
const responseCache = new Map<
  string,
  { expiresAt: number; response: HttpResponse<unknown> }
>();

/** Short-lived GET cache; all mutations invalidate the matching API collection. */
export const cacheInterceptor: HttpInterceptorFn = (request, next) => {
  const key = `${request.method}:${request.urlWithParams}`;
  if (request.method === "GET") {
    const cached = responseCache.get(key);
    if (cached && cached.expiresAt > Date.now())
      return of(cached.response.clone());
  }

  return next(request).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) {
        if (request.method === "GET") {
          responseCache.set(key, {
            response: event.clone(),
            expiresAt: Date.now() + CACHE_TTL_MS,
          });
        } else {
          for (const cacheKey of responseCache.keys()) {
            if (
              cacheKey.includes("/api/tasks") ||
              cacheKey.includes("/api/statistics")
            ) {
              responseCache.delete(cacheKey);
            }
          }
        }
      }
    }),
  );
};
