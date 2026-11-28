import { TestBed } from "@angular/core/testing";
import { provideHttpClient } from "@angular/common/http";
import {
  provideHttpClientTesting,
  HttpTestingController,
} from "@angular/common/http/testing";
import { vi } from "vitest";
import { TaskApiService } from "./task-api.service";

describe("TaskApiService", () => {
  let service: TaskApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TaskApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it("creates the API service", () => {
    expect(service).toBeTruthy();
  });

  it("exposes the mock assignee list", () => {
    expect(service.assignees().length).toBe(4);
    expect(service.assignees()[0].name).toBe("John Doe");
  });

  it("persists order positions in task patches", async () => {
    const refresh = vi.spyOn(service, "refresh");
    const update = service.updateOrder([{ id: "task-a" }, { id: "task-b" }]);

    const first = httpMock.expectOne("/api/tasks/task-a");
    const second = httpMock.expectOne("/api/tasks/task-b");
    expect(first.request.method).toBe("PATCH");
    expect(first.request.body.order).toBe(0);
    expect(second.request.body.order).toBe(1);
    first.flush({});
    second.flush({});

    await update;
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("updates a moved task status and writes target column order", async () => {
    const refresh = vi.spyOn(service, "refresh");
    const task = {
      id: "task-a",
      title: "A",
      description: "",
      status: "todo" as const,
      priority: "low" as const,
      dueDate: "2026-12-01",
      assignee: service.assignees()[0],
      tags: [],
      createdAt: "",
      updatedAt: "",
    };
    const move = service.moveTask(task, "done", [], [{ id: "task-a" }]);
    const request = httpMock.expectOne("/api/tasks/task-a");
    expect(request.request.method).toBe("PATCH");
    expect(request.request.body.status).toBe("done");
    expect(request.request.body.order).toBe(0);
    expect(request.request.body.completedAt).toBe(
      request.request.body.updatedAt,
    );
    request.flush({});

    await move;
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("creates a task with the next status-column order", async () => {
    const refresh = vi.spyOn(service, "refresh");
    const creation = service.createTask({
      title: "New task",
      description: "",
      status: "todo",
      priority: "medium",
      dueDate: "2026-12-01",
      assignee: service.assignees()[0],
      tags: [],
    });
    const request = httpMock.expectOne("/api/tasks");
    expect(request.request.method).toBe("POST");
    expect(request.request.body.order).toBe(0);
    expect(request.request.body.title).toBe("New task");
    request.flush({});
    await creation;
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("saves task edits and refreshes both resources", async () => {
    const refresh = vi.spyOn(service, "refresh");
    const task = {
      id: "task-edit",
      title: "Updated",
      description: "",
      status: "todo" as const,
      priority: "low" as const,
      dueDate: "2026-12-01",
      assignee: service.assignees()[0],
      tags: [],
      createdAt: "",
      updatedAt: "",
    };
    const update = service.updateTask(task);
    const request = httpMock.expectOne("/api/tasks/task-edit");
    expect(request.request.method).toBe("PUT");
    expect(request.request.body.title).toBe("Updated");
    request.flush({});
    await update;
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("clears the completion timestamp when reopening a task", async () => {
    const task = {
      id: "reopened",
      completedAt: "2026-11-01T12:00:00Z",
    } as Parameters<TaskApiService["updateStatus"]>[0];
    const update = service.updateStatus(task, "todo");
    const request = httpMock.expectOne("/api/tasks/reopened");
    expect(request.request.body.completedAt).toBeNull();
    request.flush({});
    await update;
  });

  it("deletes tasks and reloads the task resources", async () => {
    const refresh = vi.spyOn(service, "refresh");
    const deletion = service.deleteTask("task-delete");
    const request = httpMock.expectOne("/api/tasks/task-delete");
    expect(request.request.method).toBe("DELETE");
    request.flush({});
    await deletion;
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("preserves filtered-out tasks when saving a visible reorder", async () => {
    const cachedTasks = [
      { id: "hidden", status: "todo", order: 0 },
      { id: "visible-a", status: "todo", order: 1 },
      { id: "visible-b", status: "todo", order: 2 },
    ];
    vi.spyOn(service.tasksResource, "value").mockReturnValue({
      tasks: cachedTasks,
      meta: { totalCount: cachedTasks.length, lastUpdated: "" },
    } as never);
    vi.spyOn(service, "refresh");

    const update = service.updateOrder([
      { id: "visible-b" },
      { id: "visible-a" },
    ]);
    const hidden = httpMock.expectOne("/api/tasks/hidden");
    const visibleB = httpMock.expectOne("/api/tasks/visible-b");
    const visibleA = httpMock.expectOne("/api/tasks/visible-a");
    expect(hidden.request.body.order).toBe(0);
    expect(visibleB.request.body.order).toBe(1);
    expect(visibleA.request.body.order).toBe(2);
    hidden.flush({});
    visibleB.flush({});
    visibleA.flush({});
    await update;
  });
});
