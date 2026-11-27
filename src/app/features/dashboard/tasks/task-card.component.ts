import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from "@angular/core";
import { DatePipe } from "@angular/common";
import { Task, TaskStatus } from "../../../core/models";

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
  readonly overdue = computed(
    () =>
      this.task().status !== "done" &&
      new Date(`${this.task().dueDate}T23:59:59`) < new Date(),
  );
  readonly edit = output<Task>();
  readonly delete = output<Task>();
  readonly statusChange = output<{ task: Task; status: TaskStatus }>();
}
