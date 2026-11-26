import { computed, Injectable, signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Assignee, Statistic, StatisticsResponse, Task, TasksResponse, TaskStatus } from './models';

const EMPTY_TASKS: TasksResponse = { tasks: [], meta: { totalCount: 0, lastUpdated: '' } };
const EMPTY_STATS: StatisticsResponse = { statistics: [], lastUpdated: '' };

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  readonly tasksResource = httpResource<TasksResponse>(() => '/api/tasks', {
    defaultValue: EMPTY_TASKS,
    parse: (raw: unknown) => {
      const tasks = raw as Task[];
      return Array.isArray(tasks)
        ? { tasks, meta: { totalCount: tasks.length, lastUpdated: new Date().toISOString() } }
        : (raw as TasksResponse);
    },
  });
  readonly statisticsResource = httpResource<StatisticsResponse>(() => '/api/statistics', {
    defaultValue: EMPTY_STATS,
    parse: (raw: unknown) => {
      const statistics = raw as Statistic[];
      return Array.isArray(statistics)
        ? { statistics, lastUpdated: new Date().toISOString() }
        : (raw as StatisticsResponse);
    },
  });
  readonly assignees = signal<Assignee[]>([
    { id: 'user-001', name: 'John Doe', avatar: 'JD', email: 'john.doe@company.com' },
    { id: 'user-002', name: 'Sarah Smith', avatar: 'SS', email: 'sarah.smith@company.com' },
    { id: 'user-003', name: 'Mike Johnson', avatar: 'MJ', email: 'mike.johnson@company.com' },
    { id: 'user-004', name: 'Emily Davis', avatar: 'ED', email: 'emily.davis@company.com' },
  ]);

  constructor(private readonly client: HttpClient) {}

  async createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
    const now = new Date().toISOString();
    await firstValueFrom(this.client.post('/api/tasks', {
      ...task, id: `task-${crypto.randomUUID()}`, createdAt: now, updatedAt: now,
    }));
    this.refresh();
  }

  async updateTask(task: Task): Promise<void> {
    await firstValueFrom(this.client.put(`/api/tasks/${task.id}`, {
      ...task, updatedAt: new Date().toISOString(),
    }));
    this.refresh();
  }

  async updateStatus(task: Task, status: TaskStatus): Promise<void> {
    const completedAt = status === 'done' ? new Date().toISOString() : undefined;
    await firstValueFrom(this.client.patch(`/api/tasks/${task.id}`, { status, completedAt, updatedAt: new Date().toISOString() }));
    this.refresh();
  }

  async deleteTask(taskId: string): Promise<void> {
    await firstValueFrom(this.client.delete(`/api/tasks/${taskId}`));
    this.refresh();
  }

  refresh(): void {
    this.tasksResource.reload();
    this.statisticsResource.reload();
  }
}
