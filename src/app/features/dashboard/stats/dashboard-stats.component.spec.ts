import { ComponentFixture, TestBed } from "@angular/core/testing";
import { DashboardStatsComponent } from "./dashboard-stats.component";

describe("DashboardStatsComponent", () => {
  let fixture: ComponentFixture<DashboardStatsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardStatsComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DashboardStatsComponent);
    fixture.componentRef.setInput("stats", []);
  });

  it("renders statistics from input data", () => {
    fixture.componentRef.setInput("stats", [
      {
        id: "total",
        title: "Total Tasks",
        icon: "✓",
        value: 8,
        change: "+2",
        changeLabel: "this week",
        changeType: "positive",
        color: "#1976d2",
      },
    ]);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Total Tasks");
    expect(text).toContain("8");
    expect(text).toContain("+2");
  });

  it("shows skeleton cards while loading without statistics", () => {
    fixture.componentRef.setInput("loading", true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll(".skeleton").length).toBe(4);
  });
});
