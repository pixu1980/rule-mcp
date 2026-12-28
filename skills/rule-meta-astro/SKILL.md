---
name: rule-meta-astro
description: >-
  Use when building Astro islands-architecture sites. Supports zero CSS classes, semantic HTML, partial hydration, and integration with UI frameworks.
tags:
  - "frontend"
  - "astro"
  - "islands"
frameworks: [astro]
guardrails:
  - meta-no-duplicate-core-rules
  - meta-no-stale-file-ref
  - meta-no-stale-skill-id
  - meta-owner-named
  - meta-router-linked
  - meta-scaffold-terminated
---

# rule-meta-astro - Astro with rule-mcp Principles

This skill owns the Astro islands model: partial hydration, `.astro` components,
client-island directives and the store-and-signals mapping. Shared markup, CSS,
accessibility and structure belong to their named owners; deep material lives
in the served `references/` folder.

## When to use

- Building Astro islands-architecture sites with partial hydration
- Choosing `.astro` component boundaries or a `client:*` directive
- Connecting Astro components to a store-and-signals state layer
- Looking up Astro file-tree, CSS, barrel, performance or form patterns

## Core Rules

Inherits all rules from [rule-frontend](../rule-frontend/SKILL.md) and [rule-styleguide](../rule-styleguide/SKILL.md): markup, CSS, accessibility and structure belong to their owners.

## Component Pattern (.astro)

```astro
---
// components/TodoList/_TodoList.astro
import { TodoItem } from "../TodoItem/index.js";
import "./_TodoList.css";

export interface Props {
  todos: Array<{ id: string; title: string; completed: boolean }>;
}

const { todos } = Astro.props;
---
<section data-part="list">
  <header data-part="header">
    <h2 data-part="title">Todos</h2>
  </header>
  {todos.length > 0 ? (
    <ul data-part="items">
      {todos.map((todo) => (
        <li data-part="item">
          <TodoItem todo={todo} />
        </li>
      ))}
    </ul>
  ) : (
    <p data-part="empty">No todos yet.</p>
  )}
</section>
```

```css
/* components/TodoList/_TodoList.css */
section[data-part="list"] {
  padding: 1rem;
}
header[data-part="header"] {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}
```

## Client Island Pattern

For interactive components, extract client JS into a separate file
and load it via `client:load`:

```astro
---
// _InteractiveTodoItem.astro
import "./_InteractiveTodoItem.css";
---
<li data-part="item" class="todo-item-wrapper">
  <span data-part="title">{todo.title}</span>
  <button data-part="delete">Delete</button>
</li>

<script src="./_InteractiveTodoItem.client.js"></script>
```

```js
// _InteractiveTodoItem.client.js
// Vanilla JS - no React/Vue needed for simple interactions
document.querySelectorAll("[data-part='delete']").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest("[data-part='item']");
    item?.remove();
  });
});
```

## Astro ↔ store-and-signals mapping

| Store and signals           | Astro Equivalent                                                 |
| --------------------------- | ---------------------------------------------------------------- |
| `html\`\`` tagged templates | `.astro` template (JSX-like)                                     |
| `{{ expr }}`                | `{expression}`                                                   |
| `@click=${fn}`              | Client island JS or framework island                             |
| `adoptedStyleSheets`        | `<style>` in `.astro` (scoped by default) or external CSS import |
| `data-part="..."`           | `data-part="..."` (same)                                         |
| Component folder            | `components/PascalCase/`                                         |
| Barrel                      | `index.js` in component folder                                   |

## Project Scaffolding

All rule-mcp projects include standard config files. See [`rule-styleguide-configuration`](../rule-styleguide-configuration/SKILL.md) -> Project Scaffolding.
Use `rule_tool_styleguide_configuration mode=scaffold` to generate: `.prettierrc`, `.nvmrc`, `.editorconfig`,
`.gitignore`, `.gitattributes`, `.env.example`, `eslint.config.mjs`, `tsconfig.json`, `jsconfig.json`.

Iterate: `generate -> rule_tool_check -> fix -> rule_tool_check -> all pass`.

---

## Guardrails

Run `rule_tool_meta_astro` mode=check or `rule_tool_check` to validate code against these rules.

Key rules enforced: **no-css-classes**, **no-inline-styles**, **semantic-html**,
**external-css** (Astro `<style>` scoped blocks or external CSS imports),
**barrel-file**, **data-part**,
**jsdoc-required** (every JS/TS file MUST have complete JSDoc - see [rule-styleguide-comments](../rule-styleguide-comments/SKILL.md)),
**css-comments-required** (every CSS file MUST have file-level + section comments - see [rule-styleguide-css](../rule-styleguide-css/SKILL.md)),
**a11y-test-required** (every project MUST have Playwright + @axe-core/playwright a11y tests in `tests/a11y/` - see [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md)).

## Reference files

- [file-tree.md](references/file-tree.md) - file tree convention
- [css.md](references/css.md) - CSS in Astro, scoped `<style>`, external CSS
- [barrel.md](references/barrel.md) - barrel pattern
- [performance.md](references/performance.md) - Astro performance section and the playbook pointer
- [forms.md](references/forms.md) - Astro forms with server actions
- [astro-performance-playbook.md](references/knowledge/astro-performance-playbook.md) - detailed performance playbook
- [decision-matrix.md](references/checklists/decision-matrix.md) - symptom to cause to move
- [astro-performance-pr-checklist.md](references/checklists/astro-performance-pr-checklist.md) - PR review checklist
- [code-review-prompt.md](references/prompts/code-review-prompt.md) - performance review prompt
- [refactor-prompt.md](references/prompts/refactor-prompt.md) - refactor prompt
- [teaching-prompt.md](references/prompts/teaching-prompt.md) - teaching prompt
- [portable-system-prompt.md](references/prompts/portable-system-prompt.md) - reviewer outside the MCP server
- [audit-report-template.md](references/templates/audit-report-template.md) - audit report template
- [pr-comment-template.md](references/templates/pr-comment-template.md) - PR comment template
- [refactor-plan-template.md](references/templates/refactor-plan-template.md) - staged refactor plan

## See also

- [rule-meta](../rule-meta/SKILL.md) - meta-framework dispatcher
- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-frontend](../rule-frontend/SKILL.md) - Frontend framework index
- [rule-styleguide](../rule-styleguide/SKILL.md) - Shared frontend standards
- [rule-styleguide-css](../rule-styleguide-css/SKILL.md) - CSS rules
- [rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md) - folder layout and barrel convention
- [rule-styleguide-comments](../rule-styleguide-comments/SKILL.md) - JSDoc and comments
- [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md) - accessibility testing
- [rule-platform-web](../rule-platform-web/SKILL.md) - performance budgets, PWA and browser APIs
