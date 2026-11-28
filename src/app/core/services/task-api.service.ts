import { Injectable, signal } from "@angular/core";
import { HttpClient, httpResource } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import { invalidateTaskCache } from "../interceptors/cache.interceptor";
import {
  Assignee,
  Statistic,
  StatisticsResponse,
  Task,
  TasksResponse,
  TaskStatus,
} from "../models/models";

const EMPTY_TASKS: TasksResponse = {
  tasks: [],
  meta: { totalCount: 0, lastUpdated: "" },
};
const EMPTY_STATS: StatisticsResponse = { statistics: [], lastUpdated: "" };

@Injectable({ providedIn: "root" })
export class TaskApiService {
  readonly tasksResource = httpResource<TasksResponse>(() => "/api/tasks", {
    defaultValue: EMPTY_TASKS,
    parse: (raw: unknown) => {
      const tasks = raw as Task[];
      return Array.isArray(tasks)
        ? {
            tasks,
            meta: {
              totalCount: tasks.length,
              lastUpdated: new Date().toISOString(),
            },
          }
        : (raw as TasksResponse);
    },
  });
  readonly statisticsResource = httpResource<StatisticsResponse>(
    () => "/api/statistics",
    {
      defaultValue: EMPTY_STATS,
      parse: (raw: unknown) => {
        const statistics = raw as Statistic[];
        return Array.isArray(statistics)
          ? { statistics, lastUpdated: new Date().toISOString() }
          : (raw as StatisticsResponse);
      },
    },
  );
  readonly assignees = signal<Assignee[]>([
    {
      id: "user-001",
      name: "John Doe",
      avatar: "JD",
      email: "john.doe@company.com",
    },
    {
      id: "user-002",
      name: "Sarah Smith",
      avatar: "SS",
      email: "sarah.smith@company.com",
    },
    {
      id: "user-003",
      name: "Mike Johnson",
      avatar: "MJ",
      email: "mike.johnson@company.com",
    },
    {
      id: "user-004",
      name: "Emily Davis",
      avatar: "ED",
      email: "emily.davis@company.com",
    },
  ]);

  constructor(private readonly client: HttpClient) {}

  async createTask(
    task: Omit<Task, "id" | "createdAt" | "updatedAt">,
  ): Promise<void> {
    const now = new Date().toISOString();
    await firstValueFrom(
      this.client.post("/api/tasks", {
        ...task,
        completedAt: task.status === "done" ? now : undefined,
        order: task.order ?? this.nextOrder(task.status),
        id: `task-${crypto.randomUUID()}`,
        createdAt: now,
        updatedAt: now,
      }),
    );
    this.refresh();
  }

  async updateTask(task: Task): Promise<void> {
    const previous = this.currentTasks.find(({ id }) => id === task.id);
    const now = new Date().toISOString();
    await firstValueFrom(
      this.client.put(`/api/tasks/${task.id}`, {
        ...task,
        completedAt:
          task.status === "done" ? (task.completedAt ?? now) : undefined,
        order:
          previous && previous.status !== task.status
            ? this.nextOrder(task.status, task.id)
            : task.order,
        updatedAt: now,
      }),
    );
    this.refresh();
  }

  async updateStatus(task: Task, status: TaskStatus): Promise<void> {
    const now = new Date().toISOString();
    await firstValueFrom(
      this.client.patch(`/api/tasks/${task.id}`, {
        status,
        order: this.nextOrder(status, task.id),
        completedAt: status === "done" ? (task.completedAt ?? now) : null,
        updatedAt: now,
      }),
    );
    this.refresh();
  }

  async updateOrder(tasks: readonly Pick<Task, "id">[]): Promise<void> {
    const status = this.currentTasks.find(
      (task) => task.id === tasks[0]?.id,
    )?.status;
    const orderedTasks = status ? this.buildColumnOrder(status, tasks) : tasks;
    await Promise.all(
      orderedTasks.map((task, order) =>
        firstValueFrom(this.client.patch(`/api/tasks/${task.id}`, { order })),
      ),
    );
    this.refresh();
  }

  async moveTask(
    task: Task,
    status: TaskStatus,
    sourceTasks: readonly Pick<Task, "id">[],
    targetTasks: readonly Pick<Task, "id">[],
  ): Promise<void> {
    const now = new Date().toISOString();
    const sourceOrder = this.buildColumnOrder(
      task.status,
      sourceTasks,
      task.id,
    );
    const targetOrder = this.buildColumnOrder(
      status,
      targetTasks,
      undefined,
      task,
    );
    await Promise.all([
      ...sourceOrder.map((item, order) =>
        firstValueFrom(this.client.patch(`/api/tasks/${item.id}`, { order })),
      ),
      ...targetOrder.map((item, order) =>
        firstValueFrom(
          this.client.patch(`/api/tasks/${item.id}`, {
            ...(item.id === task.id
              ? {
                  status,
                  completedAt: status === "done" ? now : null,
                  updatedAt: now,
                }
              : {}),
            order,
          }),
        ),
      ),
    ]);
    this.refresh();
  }

  /** Merges a visible reorder into the persisted column without losing filtered cards. */
  private buildColumnOrder(
    status: TaskStatus,
    visibleOrder: readonly Pick<Task, "id">[],
    omittedId?: string,
    movedTask?: Task,
  ): Pick<Task, "id">[] {
    const column = this.currentTasks
      .filter((task) => task.status === status && task.id !== omittedId)
      .map((task, index) => ({ task, index }))
      .sort(
        (left, right) =>
          (left.task.order ?? left.index) - (right.task.order ?? right.index),
      )
      .map(({ task }) => task);
    if (column.length === 0)
      return [...visibleOrder].filter((task) => task.id !== omittedId);

    const visibleIds = new Set(
      visibleOrder
        .filter((task) => task.id !== omittedId && task.id !== movedTask?.id)
        .map((task) => task.id),
    );
    const reorderedVisible = visibleOrder.filter(
      (task) => task.id !== omittedId && task.id !== movedTask?.id,
    );
    let nextVisible = 0;
    const result: Pick<Task, "id">[] = column.map((task) =>
      visibleIds.has(task.id)
        ? (reorderedVisible[nextVisible++] ?? task)
        : task,
    );

    if (movedTask) {
      const movedIndex = visibleOrder.findIndex(
        (task) => task.id === movedTask.id,
      );
      const visibleBeforeMoved = visibleOrder
        .slice(0, movedIndex)
        .filter((task) => visibleIds.has(task.id)).length;
      const visibleSlots = column
        .map((task, index) => (visibleIds.has(task.id) ? index : -1))
        .filter((index) => index >= 0);
      result.splice(
        visibleSlots[visibleBeforeMoved] ?? result.length,
        0,
        movedTask,
      );
    }

    return result;
  }

  async deleteTask(taskId: string): Promise<void> {
    await firstValueFrom(this.client.delete(`/api/tasks/${taskId}`));
    this.refresh();
  }

  private get currentTasks(): readonly Task[] {
    return this.tasksResource.error()
      ? []
      : (this.tasksResource.value()?.tasks ?? []);
  }

  private nextOrder(status: TaskStatus, omittedId?: string): number {
    const column = this.currentTasks.filter(
      (task) => task.status === status && task.id !== omittedId,
    );
    return (
      Math.max(-1, ...column.map((task, index) => task.order ?? index)) + 1
    );
  }

  refresh(): void {
    invalidateTaskCache();
    this.tasksResource.reload();
    this.statisticsResource.reload();
  }
}
