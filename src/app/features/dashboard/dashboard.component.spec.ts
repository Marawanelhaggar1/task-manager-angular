import { provideHttpClient } from "@angular/common/http";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { provideZonelessChangeDetection, signal } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { CdkDragDrop } from "@angular/cdk/drag-drop";
import { vi } from "vitest";
import { Assignee, Task } from "../../core/models/models";
import { TaskApiService } from "../../core/task-api.service";
import { DashboardComponent } from "./dashboard.component";

describe("DashboardComponent", () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let api: {
    tasksResource: {
      value: ReturnType<typeof signal>;
      isLoading: ReturnType<typeof signal>;
      error: ReturnType<typeof signal>;
      reload: ReturnType<typeof vi.fn>;
    };
    statisticsResource: {
      value: ReturnType<typeof signal>;
      isLoading: ReturnType<typeof signal>;
      error: ReturnType<typeof signal>;
      reload: ReturnType<typeof vi.fn>;
    };
    assignees: ReturnType<typeof signal<Assignee[]>>;
    refresh: ReturnType<typeof vi.fn>;
    createTask: ReturnType<typeof vi.fn>;
    updateTask: ReturnType<typeof vi.fn>;
    updateStatus: ReturnType<typeof vi.fn>;
    updateOrder: ReturnType<typeof vi.fn>;
    moveTask: ReturnType<typeof vi.fn>;
    deleteTask: ReturnType<typeof vi.fn>;
  };

  const assignee: Assignee = {
    id: "user-001",
    name: "John Doe",
    avatar: "JD",
    email: "john@example.com",
  };
  const task: Task = {
    id: "task-1",
    title: "Review launch",
    description: "Check deployment notes",
    status: "todo",
    priority: "high",
    dueDate: "2026-12-15",
    assignee,
    tags: ["Release"],
    createdAt: "2026-11-01T10:00:00Z",
    updatedAt: "2026-11-01T10:00:00Z",
    order: 0,
  };

  beforeEach(async () => {
    api = {
      tasksResource: {
        value: signal({
          tasks: [task],
          meta: { totalCount: 1, lastUpdated: "" },
        }),
        isLoading: signal(false),
        error: signal(null),
        reload: vi.fn(),
      },
      statisticsResource: {
        value: signal({ statistics: [], lastUpdated: "" }),
        isLoading: signal(false),
        error: signal(null),
        reload: vi.fn(),
      },
      assignees: signal([assignee]),
      refresh: vi.fn(),
      createTask: vi.fn().mockResolvedValue(undefined),
      updateTask: vi.fn().mockResolvedValue(undefined),
      updateStatus: vi.fn().mockResolvedValue(undefined),
      updateOrder: vi.fn().mockResolvedValue(undefined),
      moveTask: vi.fn().mockResolvedValue(undefined),
      deleteTask: vi.fn().mockResolvedValue(undefined),
    };
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [FormBuilder, { provide: TaskApiService, useValue: api }],
    }).compileComponents();
    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
  });

  it("filters tasks by search, priority, assignee and status", () => {
    const component = fixture.componentInstance;
    component.setSearch("deployment");
    component.setPriority("high");
    component.setAssignee("user-001");
    component.setStatus("todo");
    expect(component.tasks()).toEqual([task]);
    component.setStatus("done");
    expect(component.tasks()).toEqual([]);
  });

  it("shows a recoverable message when an API resource fails to load", () => {
    api.tasksResource.error.set(new Error("offline"));
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      "Could not load dashboard data",
    );
  });

  it("opens a prefilled create form for the selected column", () => {
    fixture.componentInstance.openCreate("done");
    expect(fixture.componentInstance.showTaskForm()).toBe(true);
    expect(fixture.componentInstance.form.controls.status.value).toBe("done");
  });

  it("creates a task from valid form values and closes the form", async () => {
    const component = fixture.componentInstance;
    component.openCreate();
    component.form.patchValue({ title: "  New task  ", dueDate: "2026-12-30" });
    await component.saveTask();
    expect(api.createTask).toHaveBeenCalledWith({
      title: "New task",
      description: "",
      priority: "medium",
      status: "todo",
      dueDate: "2026-12-30",
      assignee,
      tags: [],
    });
    expect(component.showTaskForm()).toBe(false);
  });

  it("updates visible global statistics after task mutations even with a filter active", async () => {
    const component = fixture.componentInstance;
    api.statisticsResource.value.set({
      statistics: ["Total", "Completed", "In progress", "Overdue"].map(
        (title, index) => ({
          id: `stat-00${index + 1}`,
          title,
          value: 99,
          icon: "",
          change: "",
          changeLabel: "",
          changeType: "neutral",
          color: "",
        }),
      ),
    });
    const updateTasks = (tasks: Task[]) =>
      api.tasksResource.value.set({
        tasks,
        meta: { totalCount: tasks.length, lastUpdated: "" },
      });
    const counts = () => {
      fixture.detectChanges();
      return Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll(".stat-value"),
        (card) => Number(card.textContent),
      );
    };
    const overdue = { ...task, id: "overdue", dueDate: "2000-01-01T00:00:00Z" };
    component.setSearch("no matching tasks");
    expect(counts()).toEqual([1, 0, 0, 0]);

    api.createTask.mockImplementationOnce(async () =>
      updateTasks([task, overdue]),
    );
    component.openCreate();
    component.form.patchValue({ title: overdue.title, dueDate: "2000-01-01" });
    await component.saveTask();
    expect(counts()).toEqual([2, 0, 0, 1]);

    api.updateStatus.mockImplementationOnce(async () =>
      updateTasks([task, { ...overdue, status: "done" }]),
    );
    await component.changeStatus(overdue, "done");
    expect(counts()).toEqual([2, 1, 0, 0]);

    api.updateStatus.mockImplementationOnce(async () =>
      updateTasks([
        { ...task, status: "in_progress" },
        { ...overdue, status: "done" },
      ]),
    );
    await component.changeStatus(task, "in_progress");
    expect(counts()).toEqual([2, 1, 1, 0]);

    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    try {
      api.deleteTask.mockImplementationOnce(async () =>
        updateTasks([{ ...task, status: "in_progress" }]),
      );
      await component.deleteTask(overdue);
      expect(counts()).toEqual([1, 0, 1, 0]);
    } finally {
      confirm.mockRestore();
    }
  });

  it("shows a useful error when a task move fails", async () => {
    api.updateStatus.mockRejectedValueOnce(new Error("offline"));
    await fixture.componentInstance.changeStatus(task, "done");
    expect(fixture.componentInstance.errorMessage()).toContain(
      "Could not update the task status",
    );
  });

  it("updates an existing task through the form", async () => {
    const component = fixture.componentInstance;
    component.openEdit(task);
    component.form.patchValue({
      title: "Updated launch",
      dueDate: "2026-12-20",
    });
    await component.saveTask();
    expect(api.updateTask).toHaveBeenCalled();
    expect((api.updateTask.mock.calls[0] as [Task])[0].title).toBe(
      "Updated launch",
    );
    expect(component.showTaskForm()).toBe(false);
  });

  it("does not save an invalid form", async () => {
    const component = fixture.componentInstance;
    component.openCreate();
    await component.saveTask();
    expect(api.createTask).not.toHaveBeenCalled();
    expect(component.form.controls.title.touched).toBe(true);
  });

  it("reports create errors and clears the saving state", async () => {
    api.createTask.mockRejectedValueOnce(new Error("offline"));
    const component = fixture.componentInstance;
    component.openCreate();
    component.form.patchValue({ title: "New task", dueDate: "2026-12-30" });
    await component.saveTask();
    expect(component.errorMessage()).toContain("Could not save this task");
    expect(component.saving()).toBe(false);
  });

  it("persists a reordered column", async () => {
    const component = fixture.componentInstance;
    const second = { ...task, id: "task-2", title: "Second" };
    const items = [task, second];
    const container = { data: items };
    await component.drop(
      {
        previousContainer: container,
        container,
        previousIndex: 0,
        currentIndex: 1,
      } as CdkDragDrop<Task[]>,
      "todo",
    );
    expect(api.updateOrder).toHaveBeenCalledWith([second, task]);
  });

  it("reports order-save errors and reloads the board", async () => {
    api.updateOrder.mockRejectedValueOnce(new Error("offline"));
    const component = fixture.componentInstance;
    const items = [task, { ...task, id: "task-2" }];
    const container = { data: items };
    await component.drop(
      {
        previousContainer: container,
        container,
        previousIndex: 0,
        currentIndex: 1,
      } as CdkDragDrop<Task[]>,
      "todo",
    );
    expect(component.errorMessage()).toContain(
      "Could not save the new task order",
    );
    expect(api.refresh).toHaveBeenCalled();
  });

  it("persists a task move into another status column", async () => {
    const component = fixture.componentInstance;
    const source = [task];
    const target: Task[] = [];
    const previousContainer = { data: source };
    const container = { data: target };
    await component.drop(
      {
        previousContainer,
        container,
        previousIndex: 0,
        currentIndex: 0,
      } as CdkDragDrop<Task[]>,
      "done",
    );

    expect(api.moveTask).toHaveBeenCalledWith(task, "done", [], [task]);
  });
});

describe("Dashboard HTTP integration", () => {
  it("creates a task through the mock API and reloads the displayed total", async () => {
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const fixture = TestBed.createComponent(DashboardComponent);
    const http = TestBed.inject(HttpTestingController);
    const statistics = [{ id: "stat-001", title: "Total Tasks", value: 99 }];
    const root = fixture.nativeElement as HTMLElement;
    const total = () => root.querySelector(".stat-value")?.textContent?.trim();

    TestBed.tick();
    http.expectOne("/api/tasks").flush([]);
    http.expectOne("/api/statistics").flush(statistics);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(total()).toBe("0");

    const dashboard = fixture.componentInstance;
    dashboard.openCreate();
    dashboard.form.patchValue({
      title: "Integration task",
      dueDate: "2099-12-31",
    });
    const save = dashboard.saveTask();
    const post = http.expectOne({ url: "/api/tasks", method: "POST" });
    expect(post.request.body.title).toBe("Integration task");
    post.flush(post.request.body);
    await save;

    TestBed.tick();
    http
      .expectOne({ url: "/api/tasks", method: "GET" })
      .flush([post.request.body]);
    http.expectOne("/api/statistics").flush(statistics);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(total()).toBe("1");
    expect(root.textContent).toContain("Integration task");
    http.verify();
  });
});
