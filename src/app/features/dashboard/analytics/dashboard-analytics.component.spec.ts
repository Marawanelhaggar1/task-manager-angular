import { ComponentFixture, TestBed } from "@angular/core/testing";
import { DashboardAnalyticsComponent } from "./dashboard-analytics.component";

describe("DashboardAnalyticsComponent", () => {
  let fixture: ComponentFixture<DashboardAnalyticsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardAnalyticsComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DashboardAnalyticsComponent);
    fixture.componentRef.setInput("totalTasks", 12);
    fixture.componentRef.setInput("statusCounts", {
      todo: 5,
      in_progress: 3,
      done: 4,
    });
    fixture.componentRef.setInput("donutGradient", "conic-gradient(red, blue)");
  });

  it("renders totals and status counts", () => {
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("12");
    expect(text).toContain("5");
    expect(text).toContain("3");
    expect(text).toContain("4");
  });

  it("renders priority and recent activity summaries", () => {
    fixture.componentRef.setInput("priorities", [
      { key: "high", label: "High", count: 2, percent: 50 },
    ]);
    fixture.componentRef.setInput("activity", [
      {
        id: "a1",
        actor: "John Doe",
        title: "Prepare launch",
        date: "2026-11-27T10:00:00Z",
        text: "updated",
      },
    ]);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("High");
    expect(text).toContain("Prepare launch");
    expect(text).toContain("John Doe");
  });

  it("shows an empty state when there is no activity", () => {
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      "Activity will appear here as tasks are updated.",
    );
  });
});
