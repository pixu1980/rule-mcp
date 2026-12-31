# Forms (React Hook Form)

Served reference for rule-frontend-react.

### Prerequisites

- Use `react-hook-form` for all forms
- Use `zod` with `@hookform/resolvers` for validation
- Avoid form-level ad-hoc validation in individual inputs

### Step 1 - Define controlled defaults

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(255),
});

type FormData = z.infer<typeof schema>;

function MyForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", name: "" },
  });

  const onSubmit = async (data: FormData) => {
    // send data
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} data-part="form">
      <label data-part="field">
        <span data-part="label">Email</span>
        <input data-part="input" type="email" {...register("email")} />
        {errors.email && <span data-part="error">{errors.email.message}</span>}
      </label>
      <button data-part="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save"}
      </button>
    </form>
  );
}
```

### Step 2 - Scale complex forms

- Split large forms into subcomponents bound via `FormProvider` + `useFormContext`
- Use `useFieldArray` for dynamic collections
- Disable submit while `isSubmitting` to prevent double submission
- Show field-level errors consistently

```tsx
import { useForm, useFieldArray, FormProvider } from "react-hook-form";

function OrderForm() {
  const form = useForm({ defaultValues: { items: [{ product: "", qty: 1 }] } });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "items" });

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {fields.map((field, index) => (
          <ItemRow key={field.id} index={index} onRemove={() => remove(index)} />
        ))}
        <button type="button" onClick={() => append({ product: "", qty: 1 })}>
          Add Item
        </button>
        <button type="submit" disabled={form.formState.isSubmitting}>
          Submit
        </button>
      </form>
    </FormProvider>
  );
}
```

### Checklist

- [ ] `react-hook-form` + `@hookform/resolvers` + `zod` in use
- [ ] Schema validation covers full form
- [ ] Default values are controlled (no null/undefined)
- [ ] Field-level errors rendered
- [ ] Submission guarded with `isSubmitting`
- [ ] Large forms split via `FormProvider`

---
