import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from "@angular/core";
import { DatePipe } from "@angular/common";
import { Task, TaskStatus } from "../../../../core/models/models";

const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;

@Component({
  selector: "app-task-card",
  standalone: true,
  imports: [DatePipe],
  templateUrl: "./task-card.component.html",
  styleUrl: "./task-card.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCardComponent {
  readonly task = input.required<Task>();
  readonly initials = computed(
    () =>
      this.task().assignee.avatar ||
      this.task()
        .assignee.name.split(" ")
        .map((part) => part[0])
        .join(""),
  );
  private readonly timeUntilDue = computed(() => {
    const { status, dueDate } = this.task();
    if (status === "done") return Number.NaN;

    return new Date(`${dueDate.slice(0, 10)}T23:59:59`).getTime() - Date.now();
  });
  readonly overdue = computed(() => this.timeUntilDue() < 0);
  readonly dueSoon = computed(() => {
    const remaining = this.timeUntilDue();
    return remaining >= 0 && remaining < TWO_DAYS_MS;
  });
  readonly edit = output<Task>();
  readonly delete = output<Task>();
  readonly statusChange = output<{ task: Task; status: TaskStatus }>();
}
