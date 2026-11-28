import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { Statistic } from "../../../core/models/models";

@Component({
  selector: "app-dashboard-stats",
  standalone: true,
  templateUrl: "./dashboard-stats.component.html",
  styleUrl: "./dashboard-stats.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardStatsComponent {
  readonly stats = input.required<Statistic[]>();
  readonly loading = input(false);
}
