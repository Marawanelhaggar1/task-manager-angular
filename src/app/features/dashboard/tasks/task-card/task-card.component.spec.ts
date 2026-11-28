import { ComponentFixture, TestBed } from "@angular/core/testing";
import { vi } from "vitest";
import { Task } from "../../../../core/models/models";
import { TaskCardComponent } from "./task-card.component";

describe("TaskCardComponent", () => {
  let fixture: ComponentFixture<TaskCardComponent>;
  const task: Task = {
    id: "task-1",
    title: "Prepare launch",
    description: "Finish the launch checklist",
    status: "todo",
    priority: "high",
    dueDate: "2026-12-15",
    assignee: {
      id: "user-1",
      name: "Jane Doe",
      avatar: "",
      email: "jane@example.com",
    },
    tags: ["Release"],
    createdAt: "2026-11-01T10:00:00Z",
    updatedAt: "2026-11-01T10:00:00Z",
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCardComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TaskCardComponent);
    fixture.componentRef.setInput("task", task);
  });

  it("renders task details and derives fallback initials", () => {
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Prepare launch");
    expect(text).toContain("Finish the launch checklist");
    expect(text).toContain("JD");
    expect(text).toContain("Release");
  });

  it("shows the red card, red pill, and warning icon only for upcoming unfinished tasks within 48 hours", () => {
    const now = vi
      .spyOn(Date, "now")
      .mockReturnValue(new Date("2026-12-14T23:59:59").getTime());
    const element = fixture.nativeElement as HTMLElement;

    try {
      for (const [dueDate, status, dueSoon] of [
        ["2026-12-15", "todo", true],
        ["2026-12-16", "todo", false],
        ["2026-12-13", "todo", false],
        ["2026-12-15", "done", false],
      ] as const) {
        fixture.componentRef.setInput("task", { ...task, dueDate, status });
        fixture.detectChanges();
        expect(
          element.querySelector(".task-card")?.classList.contains("due-soon"),
        ).toBe(dueSoon);
        expect(
          element
            .querySelector(".priority-pill")
            ?.classList.contains("due-soon"),
        ).toBe(dueSoon);
        expect(Boolean(element.querySelector(".due-date-warning"))).toBe(
          dueSoon,
        );
      }
    } finally {
      now.mockRestore();
    }
  });

  it("emits the task when edit is requested", () => {
    const editSpy = vi.fn();
    fixture.componentInstance.edit.subscribe(editSpy);
    fixture.detectChanges();
    fixture.nativeElement.querySelector(".task-title").click();
    expect(editSpy).toHaveBeenCalledWith(task);
  });

  it("emits the selected status", () => {
    const statusSpy = vi.fn();
    fixture.componentInstance.statusChange.subscribe(statusSpy);
    fixture.detectChanges();
    const select = fixture.nativeElement.querySelector("select");
    select.value = "done";
    select.dispatchEvent(new Event("change"));
    expect(statusSpy).toHaveBeenCalledWith({ task, status: "done" });
  });
});
