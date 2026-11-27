import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { Assignee, Task, TaskStatus } from '../../../core/models';
import { TaskCardComponent } from './task-card.component';
import { TaskFiltersComponent } from './task-filters.component';

@Component({
  selector: 'app-task-board',
  standalone: true,
  imports: [DragDropModule, TaskCardComponent, TaskFiltersComponent],
  template: `
    <section class="board-section">
      <div class="board-toolbar">
        <div>
          <h2>
            My Tasks <span class="task-total">{{ total() }}</span>
          </h2>
          <p>Manage and track your team's work</p>
        </div>
        <app-task-filters
          [priority]="priority()"
          [assignee]="assignee()"
          [assignees]="assignees()"
          (priorityChange)="priorityChange.emit($event)"
          (assigneeChange)="assigneeChange.emit($event)"
          (reset)="resetFilters.emit()"
        />
      </div>
      <div class="kanban-board">
        @for (status of statuses; track status.key) {
          <section class="kanban-column" [attr.aria-label]="status.label + ' tasks'">
            <div class="column-heading">
              <div>
                <span class="status-dot" [class]="status.key"></span>
                <h3>{{ status.label }}</h3>
                <span class="column-count">{{ tasksByStatus()[status.key].length }}</span>
              </div>
              <button
                class="column-add"
                (click)="createTask.emit(status.key)"
                [attr.aria-label]="'Add task to ' + status.label"
              >
                ＋
              </button>
            </div>
            <div
              class="task-list"
              cdkDropList
              [cdkDropListData]="tasksByStatus()[status.key]"
              [cdkDropListConnectedTo]="['todo', 'in_progress', 'done']"
              [id]="status.key"
              (cdkDropListDropped)="taskDrop.emit({ event: $event, status: status.key })"
            >
              @for (task of tasksByStatus()[status.key]; track task.id) {
                <app-task-card
                  cdkDrag
                  [task]="task"
                  (edit)="editTask.emit($event)"
                  (delete)="deleteTask.emit($event)"
                  (statusChange)="statusChange.emit($event)"
                />
              } @empty {
                <div class="empty-column">No tasks here yet.</div>
              }
            </div>
          </section>
        }
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskBoardComponent {
  readonly total = input(0);
  readonly priority = input('all');
  readonly assignee = input('all');
  readonly assignees = input<Assignee[]>([]);
  readonly tasksByStatus = input.required<Record<TaskStatus, Task[]>>();
  readonly createTask = output<TaskStatus>();
  readonly editTask = output<Task>();
  readonly deleteTask = output<Task>();
  readonly statusChange = output<{ task: Task; status: TaskStatus }>();
  readonly priorityChange = output<string>();
  readonly assigneeChange = output<string>();
  readonly resetFilters = output<void>();
  readonly taskDrop = output<{ event: CdkDragDrop<Task[]>; status: TaskStatus }>();
  readonly statuses: { key: TaskStatus; label: string }[] = [
    { key: 'todo', label: 'To Do' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'done', label: 'Done' },
  ];
}
