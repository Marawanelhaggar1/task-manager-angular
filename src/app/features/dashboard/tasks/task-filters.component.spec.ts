import { ComponentFixture, TestBed } from "@angular/core/testing";
import { vi } from "vitest";
import { TaskFiltersComponent } from "./task-filters.component";

describe("TaskFiltersComponent", () => {
  let fixture: ComponentFixture<TaskFiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskFiltersComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TaskFiltersComponent);
    fixture.componentRef.setInput("assignees", [
      {
        id: "user-001",
        name: "John Doe",
        avatar: "JD",
        email: "john@example.com",
      },
    ]);
  });

  it("renders status tabs, priority, assignee, and create controls", () => {
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll(".status-tab")).toHaveLength(4);
    expect(
      element.querySelector('[aria-label="Filter by priority"]'),
    ).toBeTruthy();
    expect(
      element.querySelector('[aria-label="Filter by assignee"]'),
    ).toBeTruthy();
    expect(element.textContent).toContain("New Task");
    expect(element.textContent).toContain("John Doe");
  });

  it("emits status, priority, assignee, reset, and create requests", () => {
    const component = fixture.componentInstance;
    const statusSpy = vi.fn();
    const prioritySpy = vi.fn();
    const assigneeSpy = vi.fn();
    const resetSpy = vi.fn();
    const createSpy = vi.fn();
    component.statusChange.subscribe(statusSpy);
    component.priorityChange.subscribe(prioritySpy);
    component.assigneeChange.subscribe(assigneeSpy);
    component.reset.subscribe(resetSpy);
    component.createTask.subscribe(createSpy);
    fixture.detectChanges();

    fixture.nativeElement.querySelectorAll(".status-tab")[3].click();
    const selects = fixture.nativeElement.querySelectorAll("select");
    selects[0].value = "high";
    selects[0].dispatchEvent(new Event("change"));
    selects[1].value = "user-001";
    selects[1].dispatchEvent(new Event("change"));
    fixture.nativeElement.querySelector('[aria-label="Reset filters"]').click();
    fixture.nativeElement.querySelector(".create-button").click();

    expect(statusSpy).toHaveBeenCalledWith("done");
    expect(prioritySpy).toHaveBeenCalledWith("high");
    expect(assigneeSpy).toHaveBeenCalledWith("user-001");
    expect(resetSpy).toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalled();
  });
});
