import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from "@angular/core";
import { A11yModule } from "@angular/cdk/a11y";
import { MatButtonModule } from "@angular/material/button";
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
} from "@angular/forms";
import { Assignee, Task } from "../../../../core/models/models";

@Component({
  selector: "app-task-form",
  standalone: true,
  imports: [A11yModule, MatButtonModule, ReactiveFormsModule],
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

  get tags(): FormArray<FormControl<string>> {
    return this.form().get("tags") as FormArray<FormControl<string>>;
  }

  addTag(): void {
    this.tags.push(new FormControl("", { nonNullable: true }));
    this.tags.markAsDirty();
  }

  removeTag(index: number): void {
    this.tags.removeAt(index);
    this.tags.markAsDirty();
  }

  invalid(name: string): boolean {
    const control = this.form().get(name);
    return !!control && control.touched && control.invalid;
  }
}
