import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from "@angular/core";
import { Assignee, TaskPriority, TaskStatus } from "../../../core/models";

type PriorityFilter = TaskPriority | "all";
type StatusFilter = TaskStatus | "all";

@Component({
  selector: "app-task-filters",
  standalone: true,
  templateUrl: "./task-filters.component.html",
  styleUrl: "./task-filters.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskFiltersComponent {
  readonly priority = input<PriorityFilter>("all");
  readonly assignee = input("all");
  readonly status = input<StatusFilter>("all");
  readonly assignees = input<Assignee[]>([]);
  readonly priorityChange = output<PriorityFilter>();
  readonly assigneeChange = output<string>();
  readonly statusChange = output<StatusFilter>();
  readonly reset = output<void>();
}
