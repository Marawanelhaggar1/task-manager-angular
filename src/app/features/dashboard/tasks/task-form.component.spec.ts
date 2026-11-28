import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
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
        tags: new FormArray<FormControl<string>>([]),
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

  it("adds and removes tag controls in the rendered form", () => {
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const add = Array.from(root.querySelectorAll("button")).find(
      (button) => button.textContent?.trim() === "Add tag",
    );
    add?.click();
    fixture.detectChanges();
    const input = root.querySelector<HTMLInputElement>(".tag-row input")!;
    input.value = "Release";
    input.dispatchEvent(new Event("input"));
    expect(fixture.componentInstance.tags.value).toEqual(["Release"]);
    root.querySelector<HTMLButtonElement>(".tag-row button")?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.tags.value).toEqual([]);
    expect(root.querySelector(".tag-row")).toBeNull();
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
