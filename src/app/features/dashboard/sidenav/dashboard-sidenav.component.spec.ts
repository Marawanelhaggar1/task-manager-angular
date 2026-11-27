import { ComponentFixture, TestBed } from "@angular/core/testing";
import { vi } from "vitest";
import { DashboardSidenavComponent } from "./dashboard-sidenav.component";

describe("DashboardSidenavComponent", () => {
  let fixture: ComponentFixture<DashboardSidenavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardSidenavComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DashboardSidenavComponent);
  });

  it("marks the active view and emits navigation and create actions", () => {
    const viewSpy = vi.fn();
    const createSpy = vi.fn();
    fixture.componentInstance.viewChange.subscribe(viewSpy);
    fixture.componentInstance.createTask.subscribe(createSpy);
    fixture.componentRef.setInput("activeView", "Tasks");
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelectorAll(".nav-item.active").length,
    ).toBe(1);
    fixture.nativeElement.querySelectorAll(".nav-item")[2].click();
    fixture.nativeElement.querySelector(".new-task-button").click();
    expect(viewSpy).toHaveBeenCalledWith("Calendar");
    expect(createSpy).toHaveBeenCalled();
  });
});
