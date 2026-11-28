import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from "@angular/core";
import { CdkDragDrop, DragDropModule } from "@angular/cdk/drag-drop";
import {
  Assignee,
  Task,
  TaskPriority,
  TaskStatus,
} from "../../../core/models/models";
import { TaskCardComponent } from "./task-card/task-card.component";
import { TaskFiltersComponent } from "./task-filters/task-filters.component";

@Component({
  selector: "app-task-board",
  standalone: true,
  imports: [DragDropModule, TaskCardComponent, TaskFiltersComponent],
  templateUrl: "./task-board.component.html",
  styleUrl: "./task-board.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskBoardComponent {
  readonly priority = input<TaskPriority | "all">("all");
  readonly assignee = input("all");
  readonly status = input<TaskStatus | "all">("all");
  readonly assignees = input<Assignee[]>([]);
  readonly tasksByStatus = input.required<Record<TaskStatus, Task[]>>();
  readonly createTask = output<TaskStatus>();
  readonly editTask = output<Task>();
  readonly deleteTask = output<Task>();
  readonly statusChange = output<{ task: Task; status: TaskStatus }>();
  readonly priorityChange = output<TaskPriority | "all">();
  readonly statusChangeFilter = output<TaskStatus | "all">();
  readonly assigneeChange = output<string>();
  readonly resetFilters = output<void>();
  readonly taskDrop = output<{
    event: CdkDragDrop<Task[]>;
    status: TaskStatus;
  }>();
  readonly statuses: { key: TaskStatus; label: string }[] = [
    { key: "todo", label: "To Do" },
    { key: "in_progress", label: "In Progress" },
    { key: "done", label: "Done" },
  ];
}
