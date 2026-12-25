# Forms (Astro)

### Prerequisites

- Use **client islands** for interactive forms (`client:load`)
- Server actions in Astro 5+ for form submission
- `zod` for validation (shared between client and server)

### Server action handler

```typescript
// src/actions/contact.ts
import { defineAction } from "astro:actions";
import { z } from "zod";

export const server = {
  contact: defineAction({
    accept: "form",
    input: z.object({
      email: z.string().email(),
      message: z.string().min(10).max(1000),
    }),
    handler: async (input) => {
      return { success: true };
    },
  }),
};
```

```astro
---
// src/pages/contact.astro
import { actions } from "astro:actions";
---

<form data-part="form" method="POST" action={actions.contact}>
  <label data-part="field">
    <span data-part="label">Email</span>
    <input data-part="input" type="email" name="email" required />
  </label>
  <button data-part="submit" type="submit">Send</button>
</form>
```

### Checklist

- [ ] Client island for interactive forms
- [ ] Server actions for submission (Astro 5+)
- [ ] Shared validation schema (zod)
- [ ] Progressive enhancement works without JS

---
