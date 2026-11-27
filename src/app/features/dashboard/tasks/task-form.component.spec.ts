import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { vi } from "vitest";
import { TaskFormComponent } from "./task-form.component";

describe("TaskFormComponent", () => {
  let fixture: ComponentFixture<TaskFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskFormComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TaskFormComponent);
    fixture.componentRef.setInput(
      "form",
      new FormGroup({
        title: new FormControl("", {
          nonNullable: true,
          validators: [Validators.required],
        }),
        description: new FormControl("", { nonNullable: true }),
        priority: new FormControl("medium", { nonNullable: true }),
        status: new FormControl("todo", { nonNullable: true }),
        dueDate: new FormControl("", { nonNullable: true }),
        assigneeId: new FormControl("user-001", { nonNullable: true }),
        tags: new FormControl("", { nonNullable: true }),
      }),
    );
    fixture.componentRef.setInput("assignees", []);
  });

  it("renders the create-task form and emits close requests", () => {
    const closeSpy = vi.fn();
    fixture.componentInstance.close.subscribe(closeSpy);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      "Create a task",
    );
    fixture.nativeElement.querySelector(".modal-close").click();
    expect(closeSpy).toHaveBeenCalled();
  });

  it("emits save when the form is submitted", () => {
    const saveSpy = vi.fn();
    fixture.componentInstance.save.subscribe(saveSpy);
    fixture.detectChanges();
    fixture.nativeElement
      .querySelector("form")
      .dispatchEvent(new Event("submit"));
    expect(saveSpy).toHaveBeenCalled();
  });

  it("shows API errors and disables submission while saving", () => {
    fixture.componentRef.setInput("errorMessage", "Unable to save");
    fixture.componentRef.setInput("saving", true);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      "Unable to save",
    );
    expect(
      fixture.nativeElement.querySelector('button[type="submit"]').disabled,
    ).toBe(true);
  });
});
