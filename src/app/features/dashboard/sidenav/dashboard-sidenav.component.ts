import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from "@angular/core";

@Component({
  selector: "app-dashboard-sidenav",
  standalone: true,
  templateUrl: "./dashboard-sidenav.component.html",
  styleUrl: "./dashboard-sidenav.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardSidenavComponent {
  readonly activeView = input("Dashboard");
  readonly viewChange = output<string>();
  readonly createTask = output<void>();
  readonly items = [
    { label: "Dashboard", icon: "📊" },
    { label: "Tasks", icon: "✅" },
    { label: "Calendar", icon: "📅" },
    { label: "Analytics", icon: "📈" },
    { label: "Team", icon: "👥" },
    { label: "Settings", icon: "⚙️" },
  ];
}
