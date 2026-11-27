import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Assignee, Task } from '../../../core/models';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="modal-backdrop" (click)="close.emit()" (keydown.escape)="close.emit()">
      <section
        class="task-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        (click)="$event.stopPropagation()"
      >
        <div class="modal-heading">
          <div>
            <p class="eyebrow">TASK DETAILS</p>
            <h2 id="task-modal-title">{{ editingTask() ? 'Edit task' : 'Create a task' }}</h2>
          </div>
          <button class="modal-close" (click)="close.emit()" aria-label="Close dialog">×</button>
        </div>
        <form [formGroup]="form()" (ngSubmit)="save.emit()">
          <label class="form-field"
            >Task title<input formControlName="title" placeholder="e.g. Prepare launch checklist"
          /></label>
          @if (form().get('title')?.touched && form().get('title')?.invalid) {
            <small class="field-error">A title is required (maximum 90 characters).</small>
          }
          <label class="form-field"
            >Description<textarea
              formControlName="description"
              rows="3"
              placeholder="Add some details..."
            ></textarea>
          </label>
          <div class="form-grid">
            <label class="form-field"
              >Priority<select formControlName="priority">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select></label
            ><label class="form-field"
              >Status<select formControlName="status">
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select></label
            ><label class="form-field"
              >Due date<input type="date" formControlName="dueDate" /></label
            ><label class="form-field"
              >Assignee<select formControlName="assigneeId">
                @for (person of assignees(); track person.id) {
                  <option [value]="person.id">{{ person.name }}</option>
                }
              </select></label
            >
          </div>
          <label class="form-field"
            >Tags <input formControlName="tags" placeholder="Design, Frontend, Review"
          /></label>
          @if (errorMessage()) {
            <p class="field-error" role="alert">{{ errorMessage() }}</p>
          }
          <div class="modal-actions">
            <button type="button" class="secondary-button" (click)="close.emit()">Cancel</button
            ><button type="submit" class="primary-button" [disabled]="saving()">
              {{ saving() ? 'Saving…' : editingTask() ? 'Save changes' : 'Create task' }}
            </button>
          </div>
        </form>
      </section>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskFormComponent {
  readonly form = input.required<FormGroup>();
  readonly editingTask = input<Task | null>(null);
  readonly assignees = input<Assignee[]>([]);
  readonly errorMessage = input('');
  readonly saving = input(false);
  readonly close = output<void>();
  readonly save = output<void>();
}
