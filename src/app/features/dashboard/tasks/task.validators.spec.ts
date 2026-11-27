import { FormControl } from "@angular/forms";
import { nonWhitespaceValidator } from "./task.validators";

describe("nonWhitespaceValidator", () => {
  it("rejects empty or whitespace-only strings", () => {
    expect(nonWhitespaceValidator(new FormControl("   "))).toEqual({
      whitespace: true,
    });
  });

  it("accepts strings containing non-whitespace characters", () => {
    expect(
      nonWhitespaceValidator(new FormControl("  Plan release  ")),
    ).toBeNull();
  });

  it("does not apply string validation to non-string values", () => {
    expect(nonWhitespaceValidator(new FormControl(null))).toBeNull();
  });
});
