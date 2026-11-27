import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";

/** Rejects titles containing only whitespace while leaving the user's text untouched. */
export const nonWhitespaceValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null =>
  typeof control.value === "string" && control.value.trim().length === 0
    ? { whitespace: true }
    : null;
