import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from "@angular/common/http";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { TestBed } from "@angular/core/testing";
import { firstValueFrom } from "rxjs";
import { cacheInterceptor } from "./cache.interceptor";

describe("cacheInterceptor", () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([cacheInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it("serves a repeated GET from the cache", async () => {
    const first = firstValueFrom(
      http.get<{ value: number }>("/api/tasks?case=cache-test"),
    );
    httpMock.expectOne("/api/tasks?case=cache-test").flush({ value: 1 });
    await first;

    const cached = await firstValueFrom(
      http.get<{ value: number }>("/api/tasks?case=cache-test"),
    );
    expect(cached).toEqual({ value: 1 });
    httpMock.expectNone("/api/tasks?case=cache-test");
  });

  it("invalidates cached task and statistics reads after a mutation", async () => {
    const taskUrl = "/api/tasks?case=invalidation-test";
    const statsUrl = "/api/statistics?case=invalidation-test";
    const tasks = firstValueFrom(http.get(taskUrl));
    const stats = firstValueFrom(http.get(statsUrl));
    httpMock.expectOne(taskUrl).flush({ value: "old-task" });
    httpMock.expectOne(statsUrl).flush({ value: "old-stat" });
    await Promise.all([tasks, stats]);

    const mutation = firstValueFrom(
      http.patch("/api/tasks/task-1", { title: "Changed" }),
    );
    httpMock.expectOne("/api/tasks/task-1").flush({});
    await mutation;

    const refreshed = firstValueFrom(http.get(taskUrl));
    httpMock.expectOne(taskUrl).flush({ value: "new-task" });
    expect(await refreshed).toEqual({ value: "new-task" });
  });
});
