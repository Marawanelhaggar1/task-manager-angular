import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Assignee } from '../../../core/models';

@Component({
  selector: 'app-task-filters',
  standalone: true,
  template: `
    <div class="filters">
      <label class="filter-select"
        ><span>Priority</span
        ><select [value]="priority()" (change)="priorityChange.emit($any($event.target).value)">
          <option value="all">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select></label
      >
      <label class="filter-select"
        ><span>Assignee</span
        ><select [value]="assignee()" (change)="assigneeChange.emit($any($event.target).value)">
          <option value="all">All members</option>
          @for (person of assignees(); track person.id) {
            <option [value]="person.id">{{ person.name }}</option>
          }
        </select></label
      >
      <button class="filter-button" (click)="reset.emit()">↺ Reset</button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskFiltersComponent {
  readonly priority = input('all');
  readonly assignee = input('all');
  readonly assignees = input<Assignee[]>([]);
  readonly priorityChange = output<string>();
  readonly assigneeChange = output<string>();
  readonly reset = output<void>();
}
