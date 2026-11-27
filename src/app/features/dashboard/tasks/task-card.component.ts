import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Task, TaskStatus } from '../../../core/models';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [DatePipe],
  template: `
    <article class="task-card">
      <div class="task-card-top">
        <span class="priority-pill" [class]="task().priority">{{ task().priority }} priority</span
        ><button
          class="task-menu"
          [attr.aria-label]="'Edit ' + task().title"
          (click)="edit.emit(task())"
        >
          •••
        </button>
      </div>
      <button class="task-title" (click)="edit.emit(task())">{{ task().title }}</button>
      <p class="task-description">{{ task().description }}</p>
      <div class="task-tags">
        @for (tag of task().tags; track tag) {
          <span>{{ tag }}</span>
        }
      </div>
      <div class="task-card-footer">
        <div class="assignee">
          <span class="avatar small">{{ initials() }}</span><span>{{ task().assignee.name }}</span>
        </div>
        <span class="due-date" [class.overdue]="overdue()"
          >◷ {{ task().dueDate | date: 'MMM d' }}</span
        >
      </div>
      <div class="card-actions">
        <select
          [value]="task().status"
          (change)="statusChange.emit({ task: task(), status: $any($event.target).value })"
          [attr.aria-label]="'Change status for ' + task().title"
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option></select
        ><button (click)="delete.emit(task())" [attr.aria-label]="'Delete ' + task().title">
          Delete
        </button>
      </div>
      <span class="drag-handle" aria-hidden="true">⠿</span>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCardComponent {
  readonly task = input.required<Task>();
  readonly initials = computed(
    () =>
      this.task().assignee.avatar ||
      this.task()
        .assignee.name.split(' ')
        .map((part) => part[0])
        .join(''),
  );
  readonly overdue = computed(
    () => this.task().status !== 'done' && new Date(`${this.task().dueDate}T23:59:59`) < new Date(),
  );
  readonly edit = output<Task>();
  readonly delete = output<Task>();
  readonly statusChange = output<{ task: Task; status: TaskStatus }>();
}
