# Forms

Served reference for rule-frontend-angular.

### Which forms API

- **v22+**: prefer Signal Forms (`@angular/forms/signals`) for new forms:
  signal-based state, type-safe field access, schema-based validation. On v21
  they are experimental: use them only when the project accepts that.
- **Otherwise**: typed Reactive Forms (`FormGroup`, `FormControl`, `FormArray`),
  never template-driven forms.
- **Zoneless + Reactive Forms**: `setValue`, `patchValue`, `FormArray.push` and
  the like do not schedule change detection. A template that reads form state
  must get it through a signal (`toSignal(form.valueChanges)`) or a
  `markForCheck()`.

Check the exact Signal Forms API for the project version with
`search_documentation` before writing it.

### Typed Reactive Forms example

```typescript
import { Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";

/** Email and name form with typed controls and field-level errors. */
@Component({
  selector: "app-my-form",
  imports: [ReactiveFormsModule],
  template: `
    <form data-part="form" [formGroup]="form" (ngSubmit)="onSubmit()">
      <label data-part="field">
        <span data-part="label">Email</span>
        <input data-part="input" formControlName="email" type="email" />
        @if (form.controls.email.invalid && form.controls.email.touched) {
          <span data-part="error">{{ getError("email") }}</span>
        }
      </label>
      <button data-part="submit" [disabled]="form.invalid || submitting()">Save</button>
    </form>
  `,
})
export class MyFormComponent {
  private readonly fb = inject(FormBuilder);

  readonly submitting = signal(false);
  readonly form = this.fb.nonNullable.group({
    email: ["", [Validators.required, Validators.email]],
    name: ["", [Validators.required, Validators.minLength(2), Validators.maxLength(255)]],
  });

  getError(controlName: "email" | "name"): string {
    const control = this.form.controls[controlName];

    if (control.hasError("required")) {
      return "This field is required";
    }

    if (control.hasError("email")) {
      return "Invalid email";
    }

    return "";
  }

  onSubmit(): void {
    if (this.form.invalid) {
      return;
    }

    this.submitting.set(true);
  }
}
```

### Checklist

- [ ] Signal Forms on v22+, typed Reactive Forms otherwise (never template-driven)
- [ ] Validators applied at `FormGroup`/`FormControl` level
- [ ] Field-level errors rendered after touch
- [ ] Submit button disabled when invalid or submitting

---
