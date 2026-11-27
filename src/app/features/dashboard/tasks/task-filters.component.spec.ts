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

  it("renders all filter options", () => {
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Status");
    expect(text).toContain("Priority");
    expect(text).toContain("Assignee");
    expect(text).toContain("John Doe");
  });

  it("emits selected filter values and reset requests", () => {
    const component = fixture.componentInstance;
    const statusSpy = vi.fn();
    const prioritySpy = vi.fn();
    const assigneeSpy = vi.fn();
    const resetSpy = vi.fn();
    component.statusChange.subscribe(statusSpy);
    component.priorityChange.subscribe(prioritySpy);
    component.assigneeChange.subscribe(assigneeSpy);
    component.reset.subscribe(resetSpy);
    fixture.detectChanges();

    const selects = fixture.nativeElement.querySelectorAll("select");
    selects[0].value = "done";
    selects[0].dispatchEvent(new Event("change"));
    selects[1].value = "high";
    selects[1].dispatchEvent(new Event("change"));
    selects[2].value = "user-001";
    selects[2].dispatchEvent(new Event("change"));
    fixture.nativeElement.querySelector("button").click();

    expect(statusSpy).toHaveBeenCalledWith("done");
    expect(prioritySpy).toHaveBeenCalledWith("high");
    expect(assigneeSpy).toHaveBeenCalledWith("user-001");
    expect(resetSpy).toHaveBeenCalled();
  });
});
