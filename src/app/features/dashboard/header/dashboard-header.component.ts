import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from "@angular/core";

@Component({
  selector: "app-dashboard-header",
  standalone: true,
  templateUrl: "./dashboard-header.component.html",
  styleUrl: "./dashboard-header.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardHeaderComponent {
  readonly search = input("");
  readonly searchChange = output<string>();
}
