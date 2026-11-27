import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { DatePipe } from "@angular/common";

export interface PrioritySummary {
  key: string;
  label: string;
  count: number;
  percent: number;
}
export interface RecentActivity {
  id: string;
  title: string;
  actor: string;
  date: string;
  text: string;
}

@Component({
  selector: "app-dashboard-analytics",
  standalone: true,
  imports: [DatePipe],
  templateUrl: "./dashboard-analytics.component.html",
  styleUrl: "./dashboard-analytics.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardAnalyticsComponent {
  readonly totalTasks = input(0);
  readonly statusCounts = input.required<{
    todo: number;
    in_progress: number;
    done: number;
  }>();
  readonly donutGradient = input.required<string>();
  readonly priorities = input<PrioritySummary[]>([]);
  readonly activity = input<RecentActivity[]>([]);
}
