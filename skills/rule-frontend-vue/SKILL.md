---
name: rule-frontend-vue
description: >-
  Use when building Vue 3 Composition API components. Follows rule-mcp principles: zero CSS classes, semantic HTML, barrel file tree, data-part selectors.
tags:
  - "frontend"
  - "vue"
frameworks: [vue]
guardrails:
  - vue-no-class-binding
  - vue-no-duplicate-core-rules
  - vue-scaffold-terminated
  - vue-aux-served
  - vue-owner-named
  - vue-no-stale-skill-id
---

# rule-frontend-vue - Vue 3 with rule-mcp Principles

This skill adapts [rule-styleguide](../rule-styleguide/SKILL.md) and
a store-and-signals architecture to **Vue 3 Composition API**.

## Core Rules (inherited from rule-mcp skills)

Inherited markup, CSS, flex-first, semantic HTML, barrel and scoped-style or
utility-framework restrictions live in
[rule-styleguide-css](../rule-styleguide-css/SKILL.md),
[rule-styleguide-html](../rule-styleguide-html/SKILL.md) and
[rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md); CSS Modules
are allowed beside external `.css` files. Vue's own signature rule
`vue-no-class-binding` and the rest of the guardrail set are listed below.

## File Tree Convention

Keep `src/index.html`, `src/main.js` (`createApp`), `components/` with one
`PascalCase/` folder per component (`index.js` barrel, `_Name.vue`,
`_Name.css`, `__tests__/`) and `composables/` with `_useTodos.js`. Full tree
and naming rules: [references/file-tree.md](references/file-tree.md) and
[rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md).

## Component Pattern (SFC with external CSS)

```vue
<!-- components/TodoItem/_TodoItem.vue -->
<script setup>
import { onMounted } from "vue";

const cssText = await (await fetch(new URL("./_TodoItem.css", import.meta.url))).text();
const sheet = new CSSStyleSheet();
sheet.replaceSync(cssText);

onMounted(() => {
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
});

defineProps({
  todo: { type: Object, required: true },
  onToggle: { type: Function },
  onDelete: { type: Function },
});
</script>

<template>
  <article data-part="item" :data-state-completed="todo.completed ? 'done' : null">
    <input type="checkbox" data-part="toggle" :checked="todo.completed" @change="$emit('toggle', todo.id)" />
    <span data-part="title">{{ todo.title }}</span>
    <button data-part="delete" @click="$emit('delete', todo.id)">Delete</button>
  </article>
</template>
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

## Vue ↔ store-and-signals mapping

| Store and signals           | Vue 3 Equivalent                  |
| --------------------------- | --------------------------------- |
| `StateSignal`               | `ref()` / `reactive()`            |
| `ComputedSignal`            | `computed()`                      |
| `effect()`                  | `watchEffect()` / `watch()`       |
| `Store (Proxy)`             | `reactive()` or Pinia store       |
| `tickState` bridge          | Deep reactivity (automatic)       |
| `html\`\`` tagged templates | `<template>` block                |
| `{{ expr \| filter }}`      | `{{ expr }}` + computed / methods |
| `${value}`                  | `{{ value }}`                     |
| `@click=${fn}`              | `@click="fn"`                     |
| `model={...}` directive     | `v-model`                         |
| `<for each="x in xs">`      | `v-for="x in xs" :key="x.id"`     |
| `<if condition="c">`        | `v-if="c"`                        |
| `<switch expr="x">`         | `v-if / v-else-if / v-else` chain |
| `adoptedStyleSheets`        | `onMounted` to adopt once         |
| `data-part="..."`           | `:data-part="..."` (Vue binding)  |

## CSS Loading - Module Scope

Load component CSS from external `.css` files at module scope with
`adoptedStyleSheets`; scoped `<style>` blocks stay out. Detail:
[references/css-loading.md](references/css-loading.md).

## Lists and Conditionals

```vue
<template>
  <section data-part="list">
    <ul v-if="todos.length" data-part="items">
      <li v-for="todo in todos" :key="todo.id" data-part="item">
        {{ todo.title }}
      </li>
    </ul>
    <p v-else data-part="empty">No todos yet.</p>
  </section>
</template>
```

## State Management (Store -> reactive)

```js
// composables/_useAppStore.js
import { reactive } from "vue";

const state = reactive({
  todos: [],
  filter: "all",
});

export function useAppStore() {
  function addTodo(title) {
    state.todos.push({ id: crypto.randomUUID(), title, completed: false });
  }
  function toggleTodo(id) {
    const todo = state.todos.find((t) => t.id === id);
    if (todo) todo.completed = !todo.completed;
  }
  return { state, addTodo, toggleTodo };
}
```

## Barrel Pattern

```js
// components/TodoItem/index.js
export { default as TodoItem } from "./_TodoItem.vue";
```

---

## Project Scaffolding

All rule-mcp projects include standard config files. See [`rule-styleguide-configuration`](../rule-styleguide-configuration/SKILL.md) -> Project Scaffolding.
Use `rule_tool_styleguide_configuration mode=scaffold` to generate: `.prettierrc`, `.nvmrc`, `.editorconfig`,
`.gitignore`, `.gitattributes`, `.env.example`, `eslint.config.mjs`, `tsconfig.json`, `jsconfig.json`.

Iterate: `generate -> rule_tool_check -> fix -> rule_tool_check -> all pass`.

---

## Guardrails

Run `rule_tool_frontend_vue` mode=check or `rule_tool_check` to validate code against these rules.

Key rules enforced: **no-css-classes**, **no-inline-styles**, **semantic-html**,
**external-css** (external .css files), **barrel-file**, **data-part**,
**vue-no-class-binding** (use `data-part` not `:class`),
**jsdoc-required** (every JS/TS file MUST have complete JSDoc - see rule-styleguide -> comments.md),
**css-comments-required** (every CSS file MUST have file-level + section comments - see rule-styleguide -> css.md),
**a11y-test-required** (every project MUST have Playwright + @axe-core/playwright a11y tests in `tests/a11y/` - see rule-styleguide -> a11y.md -> Automated Testing).

## Vue 3 Performance & Best Practices

The performance playbook, the ten Vue 3 patterns, the decision matrix and the
review assets (checklists, prompts, templates) live in
[references/performance.md](references/performance.md); the source playbook is
[references/knowledge/vue-performance-playbook.md](references/knowledge/vue-performance-playbook.md).

## Forms (Vue 3)

### Prerequisites

- Use `vee-validate` + `zod` for all forms
- Use `@vee-validate/zod` for schema integration
- Prefer Composition API (`useForm`) over Options API

### Step 1 - Define form with validation

```vue
<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

const schema = toTypedSchema(
  z.object({
    email: z.string().email(),
    name: z.string().min(2).max(255),
  }),
);

const { defineField, handleSubmit, errors, isSubmitting } = useForm({
  validationSchema: schema,
  initialValues: { email: "", name: "" },
});

const [email, emailAttrs] = defineField("email");
const [name, nameAttrs] = defineField("name");

const onSubmit = handleSubmit(async (values) => {
  // send data
});
</script>

<template>
  <form data-part="form" @submit="onSubmit">
    <label data-part="field">
      <span data-part="label">Email</span>
      <input data-part="input" v-model="email" v-bind="emailAttrs" />
      <span data-part="error" v-if="errors.email">{{ errors.email }}</span>
    </label>
    <button data-part="submit" :disabled="isSubmitting">
      {{ isSubmitting ? "Saving..." : "Save" }}
    </button>
  </form>
</template>
```

### Checklist

- [ ] `vee-validate` + `@vee-validate/zod` + `zod` in use
- [ ] Schema validation covers full form
- [ ] Initial values are controlled
- [ ] Field-level errors rendered
- [ ] Submission guarded with `isSubmitting`

---

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-frontend](../rule-frontend/SKILL.md) - Frontend skill index
- [rule-styleguide](../rule-styleguide/SKILL.md) - Shared frontend standards
