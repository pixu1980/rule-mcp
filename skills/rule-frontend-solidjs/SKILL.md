---
name: rule-frontend-solidjs
description: >-
  Use when building SolidJS applications with fine-grained reactivity. Follows rule-mcp principles: zero CSS classes, semantic HTML, Signals, barrel file tree.
tags:
  - "frontend"
  - "solidjs"
frameworks: [solidjs]
guardrails:
  - solidjs-no-props-destructuring
  - solidjs-guardrail-ids-real
  - solidjs-scaffold-terminated
  - solidjs-aux-served
  - solidjs-no-stale-file-ref
  - solidjs-no-duplicate-core-rules
---

# rule-frontend-solidjs - SolidJS with rule-mcp Principles

This skill adapts [rule-styleguide](../rule-styleguide/SKILL.md) and
a store-and-signals architecture to **SolidJS** (fine-grained reactivity).

## Core Rules (inherited from rule-mcp skills)

Inherited markup, CSS, flex-first, semantic HTML and barrel conventions live in
[rule-styleguide-css](../rule-styleguide-css/SKILL.md),
[rule-styleguide-html](../rule-styleguide-html/SKILL.md) and
[rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md); CSS Modules
are allowed beside external CSS files. The SolidJS rule own concern is
`solidjs-no-props-destructuring`; the Guardrails section below lists the checks.

## File Tree Convention

Keep `src/index.html`, `src/index.jsx`, `components/` with one `PascalCase/`
folder per component (`index.js` barrel, `_Name.jsx`, `_Name.css`, `__tests__/`)
and `stores/` with `_todoStore.js`. Full tree and naming rules:
[references/file-tree.md](references/file-tree.md) and
[rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md).

## Component Pattern

```jsx
// components/TodoItem/_TodoItem.jsx
import { onMount } from "solid-js";

const cssText = await (await fetch(new URL("./_TodoItem.css", import.meta.url))).text();
const sheet = new CSSStyleSheet();
sheet.replaceSync(cssText);

export function TodoItem(props) {
  onMount(() => {
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  });

  return (
    <article data-part="item" data-state-completed={props.todo.completed ? "done" : null}>
      <input type="checkbox" data-part="toggle" checked={props.todo.completed} onChange={() => props.onToggle?.(props.todo.id)} />
      <span data-part="title">{props.todo.title}</span>
      <button data-part="delete" onClick={() => props.onDelete?.(props.todo.id)}>
        Delete
      </button>
    </article>
  );
}
```

```css
/* components/TodoItem/_TodoItem.css */
article[data-part="item"] {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-bottom: 1px solid #eee;
}
article[data-part="item"][data-state-completed="done"] {
  opacity: 0.6;
}
```

## SolidJS ↔ store-and-signals mapping

| Store and signals           | SolidJS Equivalent                                     |
| --------------------------- | ------------------------------------------------------ |
| `StateSignal`               | `createSignal()`                                       |
| `ComputedSignal`            | `createMemo()`                                         |
| `effect()`                  | `createEffect()`                                       |
| `Store (Proxy)`             | `createStore()` (proxied) or plain signals             |
| `tickState` bridge          | Solid's fine-grained reactivity (automatic)            |
| `html\`\`` tagged templates | JSX                                                    |
| `{{ expr \| filter }}`      | `{expression}`                                         |
| `${value}`                  | `{value}`                                              |
| `@click=${fn}`              | `onClick={fn}`                                         |
| `model={...}` directive     | `value` + `onInput` / `checked` + `onChange`           |
| `<for each="x in xs">`      | `<For each={items}>{(item) => <Component />}</For>`    |
| `<if condition="c">`        | `<Show when={c}>` / `<Switch>` / `<Match>`             |
| `<switch expr="x">`         | `<Switch><Match when={x === "a"}>...</Match></Switch>` |
| `adoptedStyleSheets`        | `onMount` to adopt once                                |
| `data-part="..."`           | `data-part="..."` (same)                               |

## CSS Loading Pattern

Load component CSS through `adoptedStyleSheets` in `onMount` (external `.css`
files, CSS Modules allowed). Detail: [references/css-loading.md](references/css-loading.md).

## State Management - createStore

```js
// stores/_todoStore.js
import { createStore } from "solid-js/store";

export function createTodoStore() {
  const [todos, setTodos] = createStore([]);

  return {
    todos,
    addTodo(title) {
      setTodos([...todos, { id: crypto.randomUUID(), title, completed: false }]);
    },
    toggleTodo(id) {
      const idx = todos.findIndex((t) => t.id === id);
      if (idx >= 0) setTodos(idx, "completed", (c) => !c);
    },
  };
}
```

## Lists and Conditionals

```jsx
import { For, Show } from "solid-js";

function TodoList(props) {
  return (
    <section data-part="list">
      <Show when={props.todos.length > 0} fallback={<p data-part="empty">No todos yet.</p>}>
        <ul data-part="items">
          <For each={props.todos}>{(todo) => <li data-part="item">{todo.title}</li>}</For>
        </ul>
      </Show>
    </section>
  );
}
```

## Barrel Pattern

```js
// components/TodoItem/index.js
export { TodoItem } from "./_TodoItem.jsx";
```

---

## Project Scaffolding

All rule-mcp projects include standard config files. See [`rule-styleguide-configuration`](../rule-styleguide-configuration/SKILL.md) -> Project Scaffolding.
Use `rule_tool_styleguide_configuration mode=scaffold` to generate: `.prettierrc`, `.nvmrc`, `.editorconfig`,
`.gitignore`, `.gitattributes`, `.env.example`, `eslint.config.mjs`, `tsconfig.json`, `jsconfig.json`.

Iterate: `generate -> rule_tool_check -> fix -> rule_tool_check -> all pass`.

---

## Guardrails

Run `rule_tool_frontend_solidjs` mode=check or `rule_tool_check` to validate code against these rules.

Key rules enforced: **no-css-classes**, **no-inline-styles**, **semantic-html**,
**external-css** (adoptedStyleSheets or CSS imports), **barrel-file-tree**, **data-part-naming**,
**jsdoc-required** (every JS/TS file MUST have complete JSDoc - see [rule-styleguide-comments](../rule-styleguide-comments/SKILL.md)),
**css-comments-required** (every CSS file MUST have file-level + section comments - see [rule-styleguide-css](../rule-styleguide-css/SKILL.md)),
**a11y-test-required** (every project MUST have Playwright + @axe-core/playwright a11y tests in `tests/a11y/` - see [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md) -> Automated Testing).

## SolidJS Performance & Best Practices

The performance playbook, the ten SolidJS patterns, the decision matrix and the
review assets (checklists, prompts, templates) live in
[references/performance.md](references/performance.md); the source playbook is
[references/knowledge/solidjs-performance-playbook.md](references/knowledge/solidjs-performance-playbook.md).
The first pattern (never destructure props) is enforced by
`solidjs-no-props-destructuring`.

## Forms (SolidJS)

### Prerequisites

- Use `@modular-forms/solid` + `zod` for all forms
- Signals for form state, effects for submission

### Step 1 - Define form with validation

```tsx
import { createForm, zodForm, SubmitHandler } from "@modular-forms/solid";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(255),
});

function MyForm() {
  const [form, { Form, Field }] = createForm({
    validate: zodForm(schema),
    initialValues: { email: "", name: "" },
  });

  const handleSubmit = async (values) => {
    // send data
  };

  return (
    <Form data-part="form" onSubmit={handleSubmit}>
      <Field name="email">
        {(field, props) => (
          <label data-part="field">
            <span data-part="label">Email</span>
            <input data-part="input" {...props} type="email" />
            {field.error && <span data-part="error">{field.error}</span>}
          </label>
        )}
      </Field>
      <button data-part="submit" disabled={form.submitting}>
        {form.submitting ? "Saving..." : "Save"}
      </button>
    </Form>
  );
}
```

### Checklist

- [ ] `@modular-forms/solid` + `zod` in use
- [ ] Schema validation covers full form
- [ ] Field-level errors rendered
- [ ] Submission guarded with `form.submitting`

---

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-frontend](../rule-frontend/SKILL.md) - Frontend skill index
- [rule-styleguide](../rule-styleguide/SKILL.md) - Shared frontend standards
