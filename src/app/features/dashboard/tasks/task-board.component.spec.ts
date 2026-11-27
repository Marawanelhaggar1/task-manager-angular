import { ComponentFixture, TestBed } from "@angular/core/testing";
import { vi } from "vitest";
import { TaskBoardComponent } from "./task-board.component";

describe("TaskBoardComponent", () => {
  let fixture: ComponentFixture<TaskBoardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskBoardComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TaskBoardComponent);
    fixture.componentRef.setInput("tasksByStatus", {
      todo: [],
      in_progress: [],
      done: [],
    });
    fixture.componentRef.setInput("assignees", []);
  });

  it("renders each status column", () => {
    fixture.detectChanges();
    const labels = [
      ...fixture.nativeElement.querySelectorAll(".kanban-column"),
    ].map((column: HTMLElement) => column.getAttribute("aria-label"));
    expect(labels).toEqual(["To Do tasks", "In Progress tasks", "Done tasks"]);
  });

  it("emits create requests for the chosen column", () => {
    const createSpy = vi.fn();
    fixture.componentInstance.createTask.subscribe(createSpy);
    fixture.detectChanges();
    fixture.nativeElement.querySelectorAll(".column-add")[1].click();
    expect(createSpy).toHaveBeenCalledWith("in_progress");
  });
});
