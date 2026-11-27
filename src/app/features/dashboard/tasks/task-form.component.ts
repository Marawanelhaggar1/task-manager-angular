import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { Assignee, Task } from "../../../core/models";

@Component({
  selector: "app-task-form",
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: "./task-form.component.html",
  styleUrl: "./task-form.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskFormComponent {
  readonly form = input.required<FormGroup>();
  readonly editingTask = input<Task | null>(null);
  readonly assignees = input<Assignee[]>([]);
  readonly errorMessage = input("");
  readonly saving = input(false);
  readonly close = output<void>();
  readonly save = output<void>();
}
