import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
  transferArrayItem,
} from "@angular/cdk/drag-drop";
import { TaskApiService } from "../../core/services/task-api.service";
import {
  Assignee,
  Task,
  TaskPriority,
  TaskStatus,
} from "../../core/models/models";
import { DashboardHeaderComponent } from "./header/dashboard-header.component";
import { DashboardSidenavComponent } from "./sidenav/dashboard-sidenav.component";
import { DashboardStatsComponent } from "./stats/dashboard-stats.component";
import { DashboardAnalyticsComponent } from "./analytics/dashboard-analytics.component";
import { TaskBoardComponent } from "./tasks/task-board.component";
import { TaskFormComponent } from "./tasks/task-form/task-form.component";
import { nonWhitespaceValidator } from "./tasks/task.validators";

@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [
    DragDropModule,
    DashboardHeaderComponent,
    DashboardSidenavComponent,
    DashboardStatsComponent,
    DashboardAnalyticsComponent,
    TaskBoardComponent,
    TaskFormComponent,
  ],
  templateUrl: "./dashboard.component.html",
  styleUrl: "./dashboard.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  readonly search = signal("");
  readonly priorityFilter = signal<TaskPriority | "all">("all");
  readonly assigneeFilter = signal("all");
  readonly statusFilter = signal<TaskStatus | "all">("all");
  readonly activeView = signal("Dashboard");
  readonly showTaskForm = signal(false);
  readonly editingTask = signal<Task | null>(null);
  readonly saving = signal(false);
  readonly errorMessage = signal("");

  readonly statuses: { key: TaskStatus; label: string }[] = [
    { key: "todo", label: "To Do" },
    { key: "in_progress", label: "In Progress" },
    { key: "done", label: "Done" },
  ];

  readonly form = this.fb.nonNullable.group({
    title: [
      "",
      [Validators.required, Validators.maxLength(90), nonWhitespaceValidator],
    ],
    description: ["", [Validators.maxLength(400)]],
    priority: ["medium" as TaskPriority, Validators.required],
    status: ["todo" as TaskStatus, Validators.required],
    dueDate: ["", Validators.required],
    assigneeId: ["user-001", Validators.required],
    tags: this.fb.nonNullable.array<string>([]),
  });

  readonly allTasks = computed(() =>
    this.api.tasksResource.error()
      ? []
      : (this.api.tasksResource.value()?.tasks ?? []),
  );

  readonly tasks = computed(() => {
    const source = this.allTasks();
    const query = this.search().trim().toLowerCase();
    return source
      .map((task, index) => ({ task, index }))
      .sort(
        (left, right) =>
          (left.task.order ?? left.index) - (right.task.order ?? right.index),
      )
      .map(({ task }) => task)
      .filter((task) => {
        const matchesQuery =
          !query ||
          `${task.title} ${task.description}`.toLowerCase().includes(query);
        const matchesPriority =
          this.priorityFilter() === "all" ||
          task.priority === this.priorityFilter();
        const matchesAssignee =
          this.assigneeFilter() === "all" ||
          task.assignee.id === this.assigneeFilter();
        const matchesStatus =
          this.statusFilter() === "all" || task.status === this.statusFilter();
        return (
          matchesQuery && matchesPriority && matchesAssignee && matchesStatus
        );
      });
  });

  readonly groupedTasks = computed(() => ({
    todo: this.tasks().filter((task) => task.status === "todo"),
    in_progress: this.tasks().filter((task) => task.status === "in_progress"),
    done: this.tasks().filter((task) => task.status === "done"),
  }));

  readonly stats = computed(() => {
    if (this.loadErrorMessage()) return [];
    const tasks = this.allTasks();
    const counts = new Map([
      ["stat-001", tasks.length],
      ["stat-002", tasks.filter((task) => task.status === "done").length],
      [
        "stat-003",
        tasks.filter((task) => task.status === "in_progress").length,
      ],
      ["stat-004", tasks.filter((task) => this.isOverdue(task)).length],
    ]);
    return (this.api.statisticsResource.value()?.statistics ?? []).map(
      (stat) => ({ ...stat, value: counts.get(stat.id) ?? stat.value }),
    );
  });
  readonly statusCounts = computed(() => ({
    todo: this.groupedTasks().todo.length,
    in_progress: this.groupedTasks().in_progress.length,
    done: this.groupedTasks().done.length,
  }));
  readonly loading = computed(
    () =>
      this.api.tasksResource.isLoading() ||
      this.api.statisticsResource.isLoading(),
  );
  readonly loadErrorMessage = computed(() =>
    this.api.tasksResource.error() || this.api.statisticsResource.error()
      ? "Could not load dashboard data. Check that the mock API is running and refresh."
      : "",
  );
  readonly donutGradient = computed(() => {
    const total = Math.max(this.tasks().length, 1);
    const a = (this.groupedTasks().todo.length / total) * 100;
    const b = (this.groupedTasks().in_progress.length / total) * 100 + a;
    return `conic-gradient(var(--color-primary) 0 ${a}%, var(--color-status-in-progress) ${a}% ${b}%, var(--color-status-done) ${b}% 100%)`;
  });
  readonly prioritySummary = computed(() => {
    const all = this.tasks();
    const total = Math.max(all.length, 1);
    return (
      [
        {
          key: "high",
          label: "High",
          count: all.filter((t) => t.priority === "high").length,
        },
        {
          key: "medium",
          label: "Medium",
          count: all.filter((t) => t.priority === "medium").length,
        },
        {
          key: "low",
          label: "Low",
          count: all.filter((t) => t.priority === "low").length,
        },
      ] as const
    ).map((item) => ({ ...item, percent: (item.count / total) * 100 }));
  });

  readonly recentActivity = computed(() =>
    [...this.tasks()]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 4)
      .map((task) => ({
        id: task.id,
        title: task.title,
        actor: task.assignee.name,
        date: task.updatedAt,
        text: task.status === "done" ? "completed" : "updated",
      })),
  );

  constructor(
    private readonly api: TaskApiService,
    private readonly fb: FormBuilder,
  ) {}

  setSearch(value: string): void {
    this.search.set(value);
  }
  setPriority(value: TaskPriority | "all"): void {
    this.priorityFilter.set(value);
  }
  setAssignee(value: string): void {
    this.assigneeFilter.set(value);
  }
  setStatus(value: TaskStatus | "all"): void {
    this.statusFilter.set(value);
  }
  setView(view: string): void {
    this.activeView.set(view);
  }

  resetFilters(): void {
    this.search.set("");
    this.priorityFilter.set("all");
    this.assigneeFilter.set("all");
    this.statusFilter.set("all");
  }

  openCreate(status: TaskStatus = "todo"): void {
    this.editingTask.set(null);
    this.form.controls.tags.clear();
    this.form.reset({
      title: "",
      description: "",
      priority: "medium",
      status,
      dueDate: "",
      assigneeId: "user-001",
    });
    this.errorMessage.set("");
    this.showTaskForm.set(true);
  }

  openEdit(task: Task): void {
    this.editingTask.set(task);
    this.form.setControl("tags", this.fb.nonNullable.array(task.tags));
    this.form.reset({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate.slice(0, 10),
      assigneeId: task.assignee.id,
      tags: task.tags,
    });
    this.errorMessage.set("");
    this.showTaskForm.set(true);
  }

  refresh(): void {
    this.api.refresh();
  }
  assignees(): Assignee[] {
    return this.api.assignees();
  }

  closeForm(): void {
    if (this.saving()) return;
    this.dismissForm();
  }

  private dismissForm(): void {
    this.showTaskForm.set(false);
    this.editingTask.set(null);
  }

  async saveTask(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set("");
    try {
      const value = this.form.getRawValue();
      const assignee = this.api
        .assignees()
        .find((person) => person.id === value.assigneeId);
      if (!assignee) throw new Error("Please select a valid assignee.");
      const payload = {
        title: value.title.trim(),
        description: value.description.trim(),
        priority: value.priority,
        status: value.status,
        dueDate: value.dueDate,
        assignee,
        tags: [...new Set(value.tags.map((tag) => tag.trim()).filter(Boolean))],
      };
      const current = this.editingTask();
      if (current) await this.api.updateTask({ ...current, ...payload });
      else await this.api.createTask(payload);
      this.dismissForm();
    } catch {
      this.errorMessage.set(
        "Could not save this task. Check that the mock API is running and try again.",
      );
    } finally {
      this.saving.set(false);
    }
  }

  async deleteTask(task: Task): Promise<void> {
    if (
      !window.confirm(`Delete “${task.title}”? This action cannot be undone.`)
    )
      return;
    try {
      this.errorMessage.set("");
      await this.api.deleteTask(task.id);
    } catch {
      this.errorMessage.set("Could not delete the task. Please try again.");
    }
  }

  async drop(event: CdkDragDrop<Task[]>, status: TaskStatus): Promise<void> {
    this.errorMessage.set("");
    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
      try {
        await this.api.updateOrder(event.container.data);
      } catch {
        this.errorMessage.set(
          "Could not save the new task order. Please try again.",
        );
        this.api.refresh();
      }
      return;
    }
    const task = event.previousContainer.data[event.previousIndex];
    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex,
    );
    try {
      await this.api.moveTask(
        task,
        status,
        event.previousContainer.data,
        event.container.data,
      );
    } catch {
      this.errorMessage.set("Could not move the task. Please try again.");
      this.api.refresh();
    }
  }

  async changeStatus(task: Task, status: TaskStatus): Promise<void> {
    this.errorMessage.set("");
    try {
      await this.api.updateStatus(task, status);
    } catch {
      this.errorMessage.set(
        "Could not update the task status. Please try again.",
      );
    }
  }

  assigneeInitials(assignee: Assignee): string {
    return (
      assignee.avatar ||
      assignee.name
        .split(" ")
        .map((part) => part[0])
        .join("")
    );
  }
  isOverdue(task: Task): boolean {
    return (
      task.status !== "done" &&
      new Date(`${task.dueDate.slice(0, 10)}T23:59:59`) < new Date()
    );
  }
  trackTask(_index: number, task: Task): string {
    return task.id;
  }
}
