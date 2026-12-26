---
name: rule-frontend-svelte
description: >-
  Use when building Svelte 5 applications with runes API. Follows rule-mcp principles: zero CSS classes, semantic HTML, $state/$derived, barrel file tree.
tags:
  - "frontend"
  - "svelte"
frameworks: [svelte]
guardrails:
  - svelte-no-class-directive
  - svelte-guardrail-ids-real
  - svelte-scaffold-terminated
  - svelte-aux-served
  - svelte-no-stale-file-ref
  - svelte-no-duplicate-core-rules
---

# rule-frontend-svelte - Svelte 5 with rule-mcp Principles

This skill adapts [rule-styleguide](../rule-styleguide/SKILL.md) and
a store-and-signals architecture to **Svelte 5 runes API**.

## Core Rules (inherited from rule-mcp skills)

Inherited markup, CSS, flex-first, semantic HTML and barrel conventions live in
[rule-styleguide-css](../rule-styleguide-css/SKILL.md),
[rule-styleguide-html](../rule-styleguide-html/SKILL.md) and
[rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md); CSS Modules
are allowed beside external `.css` files. The Svelte-specific rule stays:
`<style>` tags are scoped per component by the compiler and are the primary CSS
mechanism, with external CSS imports only for global styles.

## File Tree Convention

Keep `src/index.html`, `src/main.js` (`mount(App, target)`), `components/` with one
`PascalCase/` folder per component (`index.js` barrel, `_Name.svelte`,
`_Name.css`, `__tests__/`) and `stores/` with `_todos.svelte.js`. Full tree and
naming rules: [references/file-tree.md](references/file-tree.md) and
[rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md).

## Component Pattern

Use Svelte's native `<style>` tag for component-scoped CSS.
Svelte scopes styles to the component at compile time - no `adoptedStyleSheets` needed.

```svelte
<!-- components/TodoItem/_TodoItem.svelte -->
<script>
  let { todo, ontoggle, ondelete } = $props();
</script>

<article
  data-part="item"
  data-state-completed={todo.completed ? "done" : ""}
>
  <input
    type="checkbox"
    data-part="toggle"
    bind:checked={todo.completed}
    onchange={() => ontoggle?.(todo.id)}
  />
  <span data-part="title">{todo.title}</span>
  <button data-part="delete" onclick={() => ondelete?.(todo.id)}>
    Delete
  </button>
</article>

<style>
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
</style>
```

## CSS Loading in Svelte

Use the compiler-scoped `<style>` tag for component CSS (the documented Svelte
exception), with external `.css` imports only for global styles and CSS Modules
allowed beside them. Detail: [references/css-loading.md](references/css-loading.md).

## Svelte ↔ store-and-signals mapping

| Store and signals           | Svelte 5 Equivalent                            |
| --------------------------- | ---------------------------------------------- |
| `StateSignal`               | `$state()` rune                                |
| `ComputedSignal`            | `$derived()` rune                              |
| `effect()`                  | `$effect()` rune                               |
| `Store (Proxy)`             | `$state()` object or Svelte store              |
| `tickState` bridge          | `$state()` deep reactivity (automatic)         |
| `html\`\`` tagged templates | Template in `.svelte` file                     |
| `{{ expr \| filter }}`      | `{expression}` + `$derived`                    |
| `${value}`                  | `{value}`                                      |
| `@click=${fn}`              | `onclick={fn}`                                 |
| `model={...}` directive     | `bind:value` / `bind:checked`                  |
| `<for each="x in xs">`      | `{#each xs as x (x.id)}`                       |
| `<if condition="c">`        | `{#if c}`                                      |
| `<switch expr="x">`         | `{#if}` / `{:else if}` chain                   |
| `adoptedStyleSheets`        | `<style>` tag in `.svelte` (scoped by default) |

## Lists and Conditionals

```svelte
<section data-part="list">
  {#if todos.length > 0}
    <ul data-part="items">
      {#each todos as todo (todo.id)}
        <li data-part="item">{todo.title}</li>
      {/each}
    </ul>
  {:else}
    <p data-part="empty">No todos yet.</p>
  {/if}
</section>
```

## State Management - $state as Store

```js
// stores/_todos.svelte.js
let todos = $state([]);

export function getTodos() {
  return todos;
}

export function addTodo(title) {
  todos.push({ id: crypto.randomUUID(), title, completed: false });
}

export function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) todo.completed = !todo.completed;
}
```

## Barrel Pattern

```js
// components/TodoItem/index.js
export { default as TodoItem } from "./_TodoItem.svelte";
```

---

## Project Scaffolding

All rule-mcp projects include standard config files. See [`rule-styleguide-configuration`](../rule-styleguide-configuration/SKILL.md) -> Project Scaffolding.
Use `rule_tool_styleguide_configuration mode=scaffold` to generate: `.prettierrc`, `.nvmrc`, `.editorconfig`,
`.gitignore`, `.gitattributes`, `.env.example`, `eslint.config.mjs`, `tsconfig.json`, `jsconfig.json`.

---

## Guardrails

Markup, CSS, accessibility and comment rules are owned by
[rule-styleguide-css](../rule-styleguide-css/SKILL.md),
[rule-styleguide-html](../rule-styleguide-html/SKILL.md),
[rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md) and
[rule-styleguide-comments](../rule-styleguide-comments/SKILL.md). The Svelte
compiler-scoped `<style>` tag is the documented CSS exception, and CSS Modules
are allowed beside external `.css` files.

Svelte owns these rules: `svelte-no-class-directive`, `svelte-guardrail-ids-real`,
`svelte-scaffold-terminated`, `svelte-aux-served`, `svelte-no-stale-file-ref`
and `svelte-no-duplicate-core-rules`.

## Svelte 5 Performance & Best Practices

The performance playbook, the ten Svelte 5 patterns, the decision matrix and
the review assets (checklists, prompts, templates) live in
[references/performance.md](references/performance.md); the source playbook is
[references/knowledge/svelte-performance-playbook.md](references/knowledge/svelte-performance-playbook.md).

## Forms (Svelte 5)

### Prerequisites

- Use `sveltekit-superforms` + `zod` for form handling
- Use `$state()` runes for reactive form state

### Step 1 - Define form with validation

```svelte
<script lang="ts">
  import { superForm } from "sveltekit-superforms";
  import { zod } from "sveltekit-superforms/adapters";
  import { z } from "zod";

  const schema = z.object({
    email: z.string().email(),
    name: z.string().min(2).max(255),
  });

  const form = superForm(
    { email: "", name: "" },
    { validators: zod(schema) }
  );

  const { data, errors, submit, submitting } = form;
</script>

<form data-part="form" method="POST" use:submit>
  <label data-part="field">
    <span data-part="label">Email</span>
    <input data-part="input" type="email" bind:value={data.email} />
    {#if errors.email}
      <span data-part="error">{errors.email}</span>
    {/if}
  </label>
  <button data-part="submit" disabled={submitting}>
    {submitting ? "Saving..." : "Save"}
  </button>
</form>
```

### Checklist

- [ ] `sveltekit-superforms` + `zod` in use
- [ ] Schema validation covers full form
- [ ] `bind:value` for controlled inputs
- [ ] Field-level errors rendered
- [ ] Submission guarded with `submitting`

---

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-frontend](../rule-frontend/SKILL.md) - Frontend skill index
- [rule-styleguide](../rule-styleguide/SKILL.md) - Shared frontend standards
