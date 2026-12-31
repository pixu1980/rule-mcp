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

### Signal Forms example (v22+)

`FormRoot` sets `novalidate`, handles the submit event and runs `submission.action`
only when no validator fails. It does not set any ARIA attribute: bind
`aria-invalid` and `aria-describedby` yourself.

```typescript
import { Component, inject, Service, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import { email, form, FormField, FormRoot, required } from "@angular/forms/signals";

/** The fields a visitor fills in to sign up. */
export interface SignUp {
  email: string;
  name: string;
}

/** Sends a sign-up to the backend. */
@Service()
export class SignUpService {
  private readonly http = inject(HttpClient);

  send(value: SignUp): Promise<void> {
    return firstValueFrom(this.http.post<void>("/api/sign-up", value));
  }
}

/** Sign-up form built on Signal Forms, with field-level and server errors. */
@Component({
  selector: "sign-up",
  imports: [FormField, FormRoot],
  template: `
    <form data-part="form" [formRoot]="signUp">
      <label data-part="field">
        <span data-part="label">Email</span>
        <input
          data-part="input"
          type="email"
          autocomplete="email"
          [formField]="signUp.email"
          [attr.aria-invalid]="showErrors(signUp.email())"
          [attr.aria-describedby]="showErrors(signUp.email()) ? 'email-error' : null"
        />
      </label>
      @if (showErrors(signUp.email())) {
        <p data-part="error" id="email-error">{{ signUp.email().errors()[0].message }}</p>
      }

      <label data-part="field">
        <span data-part="label">Name</span>
        <input
          data-part="input"
          autocomplete="name"
          [formField]="signUp.name"
          [attr.aria-invalid]="showErrors(signUp.name())"
          [attr.aria-describedby]="showErrors(signUp.name()) ? 'name-error' : null"
        />
      </label>
      @if (showErrors(signUp.name())) {
        <p data-part="error" id="name-error">{{ signUp.name().errors()[0].message }}</p>
      }

      @if (failed()) {
        <p data-part="error" role="alert">Sign-up failed. Try again.</p>
      }
      <button type="submit" data-part="submit" [disabled]="signUp().invalid() || signUp().submitting()">Sign up</button>
    </form>
  `,
})
export class SignUpForm {
  private readonly service = inject(SignUpService);
  private readonly model = signal<SignUp>({ email: "", name: "" });

  protected readonly failed = signal(false);
  protected readonly signUp = form(
    this.model,
    (path) => {
      required(path.email, { message: "Enter your email" });
      email(path.email, { message: "Enter a valid email" });
      required(path.name, { message: "Enter your name" });
    },
    {
      submission: {
        action: async (field) => {
          this.failed.set(false);

          try {
            await this.service.send(field().value());
          } catch {
            this.failed.set(true);
          }

          return undefined;
        },
      },
    },
  );

  protected showErrors(field: { touched(): boolean; invalid(): boolean }): boolean {
    return field.touched() && field.invalid();
  }
}
```

Return an error from `action` only when a field value caused it, with `fieldTree`
pointing at that field (`{ fieldTree: field.email, kind: "server", message: "Already registered" }`).
That error stays, and keeps the form invalid, until the value changes. A failed
request is not a wrong value: keep it in its own signal, as above, or the visitor
cannot retry.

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
      @for (field of fields; track field.name) {
        <label data-part="field">
          <span data-part="label">{{ field.label }}</span>
          <input
            data-part="input"
            [type]="field.type"
            [autocomplete]="field.name"
            [formControlName]="field.name"
            [attr.aria-invalid]="getError(field.name) !== ''"
            [attr.aria-describedby]="getError(field.name) ? field.name + '-error' : null"
          />
        </label>
        @if (getError(field.name); as error) {
          <p data-part="error" [id]="field.name + '-error'">{{ error }}</p>
        }
      }
      <button type="submit" data-part="submit" [disabled]="form.invalid || submitting()">Save</button>
    </form>
  `,
})
export class MyFormComponent {
  private readonly fb = inject(FormBuilder);

  protected readonly fields = [
    { name: "email", label: "Email", type: "email" },
    { name: "name", label: "Name", type: "text" },
  ] as const;

  readonly submitting = signal(false);
  readonly form = this.fb.nonNullable.group({
    email: ["", [Validators.required, Validators.email]],
    name: ["", [Validators.required, Validators.minLength(2), Validators.maxLength(255)]],
  });

  getError(controlName: "email" | "name"): string {
    const control = this.form.controls[controlName];

    if (!control.touched || control.valid) {
      return "";
    }

    if (control.hasError("required")) {
      return "This field is required";
    }

    if (control.hasError("email")) {
      return "Invalid email";
    }

    return "Use 2 to 255 characters";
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
- [ ] Field-level errors rendered after touch, linked with `aria-describedby`, and the field marked `aria-invalid`
- [ ] Every required control has a field in the template, or the form can never become valid
- [ ] Submit button disabled when invalid or submitting

---
