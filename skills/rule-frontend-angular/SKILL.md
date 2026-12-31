---
name: rule-frontend-angular
description: >-
  Use when building Angular standalone components. Follows rule-mcp principles: zero CSS classes, semantic HTML, barrel file tree, data-part selectors.
tags:
  - "frontend"
  - "angular"
frameworks: [angular]
guardrails:
  - angular-no-ngclass
  - angular-no-style-binding
  - angular-no-legacy-control-flow
  - angular-no-ngmodule
  - angular-guardrail-ids-real
  - angular-css-modules-consistent
  - angular-scaffold-terminated
  - angular-aux-served
  - angular-no-duplicate-core-rules
---

# rule-frontend-angular - Angular with rule-mcp Principles

This skill adapts [rule-styleguide](../rule-styleguide/SKILL.md) and
a store-and-signals architecture to **Angular standalone components**.

## Step 0 - Pin the Angular version and load the official guidance

Several rules below depend on the Angular major version. Before writing or
reviewing code:

1. Read the version: `frameworkVersion` from the Angular CLI MCP `list_projects`
   tool, or `@angular/core` in `package.json`.
2. With the Angular CLI MCP server available, call `get_best_practices` with the
   workspace path to load the version-matched official guide, and
   `search_documentation` (with the major version) for any API you are unsure of.
   Never guess an API from memory.
3. Apply the version notes in this skill (`v17+`, `v19+`, `v22+`). The examples
   target v20+; on older versions fall back to the noted legacy form.
4. Where the official guide and this skill disagree, this skill wins only on the
   rule-mcp conventions it states explicitly as deviations (see Core Rules).

## Core Rules (inherited from rule-mcp skills)

Inherited markup, CSS, flex, semantic HTML and barrel rules live in
[rule-styleguide-css](../rule-styleguide-css/SKILL.md),
[rule-styleguide-html](../rule-styleguide-html/SKILL.md) and
[rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md). The two
Angular lines stay here:

1. **No Angular Material CDK Overlay inline styles** - use CSS `[data-part]` instead.
2. **Standalone components** - no NgModules. Omit `standalone: true`: it is the
   default since v19 (write it explicitly only on v14-v18).

## File Tree Convention

Keep `src/index.html`, `src/main.ts` (`bootstrapApplication`), `components/`
with one PascalCase folder per component (`index.ts` barrel, `_Name.component.ts`,
`_Name.component.css`, `_Name.consts.ts`, `__tests__/`) and `services/` with
`_todo.service.ts`. The full tree and barrel rule live in
[references/file-tree.md](references/file-tree.md) and
[rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md).

## Component Pattern

```typescript
// components/TodoItem/_TodoItem.component.ts
import { Component, input, output } from "@angular/core";

import type { Todo } from "../../services";

/** One todo row: toggles completion and asks its parent to delete it. */
@Component({
  selector: "todo-item",
  styleUrl: "./_TodoItem.component.css",
  template: `
    <article data-part="item" [attr.data-state-completed]="todo().completed ? 'done' : null">
      <label data-part="title">
        <input type="checkbox" data-part="toggle" [checked]="todo().completed" (change)="toggle.emit(todo().id)" />
        {{ todo().title }}
      </label>
      <button type="button" data-part="delete" [attr.aria-label]="'Delete ' + todo().title" (click)="delete.emit(todo().id)">Delete</button>
    </article>
  `,
})
export class TodoItem {
  readonly todo = input.required<Todo>();
  readonly toggle = output<string>();
  readonly delete = output<string>();
}
```

```css
/**
 * FILE: components/TodoItem/_TodoItem.component.css
 * USAGE: Styles for TodoItem
 * SCOPE: todo-item
 */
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

## Angular ↔ store-and-signals mapping

| Store and signals           | Angular Equivalent                            |
| --------------------------- | --------------------------------------------- |
| `StateSignal`               | `signal()`                                    |
| `ComputedSignal`            | `computed()` / `linkedSignal()` (writable)    |
| `effect()`                  | `effect()` (side effects only)                |
| `Store (Proxy)`             | Service + `signal()`                          |
| `html\`\`` tagged templates | Component `template`                          |
| `{{ expr }}`                | `{{ expr }}`                                  |
| `@click=${fn}`              | `(click)="fn()"`                              |
| `model={...}` directive     | `model()` with `[(prop)]`                     |
| `<for each="x in xs">`      | `@for (x of xs; track x.id)`                  |
| `<if condition="c">`        | `@if (c)`                                     |
| `adoptedStyleSheets`        | `styleUrl` in @Component decorator            |
| `data-part="..."`           | `data-part="..."` or `[attr.data-part]="..."` |

## CSS Loading - Angular Style

Use Angular's native `styleUrl` (v17+; `styleUrls: [...]` before) in the
`@Component` decorator with a path relative to the component file; Angular
handles scoped CSS loading, so no fetch or adoptedStyleSheets is needed.
CSS Modules are allowed beside `styleUrl` and external component CSS. Detail:
[references/css-loading.md](references/css-loading.md).

## Lists and Conditionals (Angular 17+ @ syntax)

Use the built-in control flow; `*ngIf` / `*ngFor` / `*ngSwitch` are legacy.

```typescript
/** Todo list with an empty state, built on the @if / @for control flow. */
@Component({
  selector: "todo-list",
  template: `
    <section data-part="list">
      @if (todos().length > 0) {
        <ul data-part="items">
          @for (todo of todos(); track todo.id) {
            <li data-part="item">{{ todo.title }}</li>
          }
        </ul>
      } @else {
        <p data-part="empty">No todos yet.</p>
      }
    </section>
  `,
})
export class TodoList {
  readonly todos = input<Todo[]>([]);
}
```

## Modern Angular APIs (v17+ unless noted)

- **Inputs, outputs, two-way binding**: `input()` / `input.required()`, `output()`,
  `model()`. Not `@Input` / `@Output` / `EventEmitter`.
- **Dependency injection**: `inject()`, not constructor parameters.
- **Host bindings**: the `host: {}` object of `@Component` / `@Directive`, not
  `@HostBinding` / `@HostListener`.
- **Template imports**: import only the directives and pipes the template uses
  (`AsyncPipe`, `DatePipe`, ...). Never `CommonModule`.
- **Derived state**: `computed()`; `linkedSignal()` (v19+) when derived state must
  also be writable. Never `mutate()` on a signal: use `set()` / `update()`.
- **Async data**: `resource()` (v19+) / `httpResource()` (v19.2+) for signal-based
  loading, experimental until v22 (stable); RxJS only for real stream composition.
  See [references/data-loading.md](references/data-loading.md).
- **Images**: `NgOptimizedImage` (`ngSrc`) for static images; it does not apply to
  inline base64.
- **Services**: `@Service()` on v22+ for singletons, it is provided automatically;
  `@Injectable({ providedIn: "root" })` before.
- **Animations**: `animate.enter` / `animate.leave` (v20.2+), never the deprecated
  `@angular/animations`. See [references/animations.md](references/animations.md).
- **Testing**: `setInput()` and `whenStable()`, not `detectChanges()`.
  See [references/testing.md](references/testing.md).
- **Server rendering**: hydrate, and render the same DOM on both sides.
  See [references/server-rendering.md](references/server-rendering.md).

## Barrel Pattern

```typescript
// components/TodoItem/index.ts
export { TodoItem } from "./_TodoItem.component";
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
[rule-styleguide-comments](../rule-styleguide-comments/SKILL.md). CSS Modules are
allowed beside Angular `styleUrl` and external component CSS, matching the
external-CSS owner rule.

Angular owns these rules: `angular-no-ngclass`, `angular-no-style-binding`,
`angular-no-legacy-control-flow`, `angular-no-ngmodule`, `angular-guardrail-ids-real`, `angular-css-modules-consistent`,
`angular-scaffold-terminated`, `angular-aux-served` and
`angular-no-duplicate-core-rules`.

- **angular-no-ngclass**: No `class`, `[class]`, `[class.x]`, `ngClass` or host class binding. State goes in `[attr.data-*]`.
- **angular-no-style-binding**: No `[style]`, `[style.x]`, `ngStyle` or host style binding. Only a custom property binding (`[style.--x]`) passes.
- **angular-no-legacy-control-flow**: `@if` / `@for` / `@switch`, never `*ngIf` / `*ngFor` / `ngSwitch`. Skipped when `package.json` puts the project below v17.

## Angular Performance & Best Practices

The performance lens covers OnPush and zoneless, signals over
`BehaviorSubject` plus `async` pipe, stable identity in `@for`, synchronous
`computed`, `ngOnDestroy`/`takeUntilDestroyed` cleanup, component-local state,
lazy feature routes, single responsibility, `@defer` below the fold and avoiding
`ngDoCheck`. Full playbook and review assets:
[references/performance.md](references/performance.md),
[references/knowledge/angular-performance-playbook.md](references/knowledge/angular-performance-playbook.md),
[references/checklists/decision-matrix.md](references/checklists/decision-matrix.md),
[references/checklists/angular-performance-pr-checklist.md](references/checklists/angular-performance-pr-checklist.md),
[references/prompts/code-review-prompt.md](references/prompts/code-review-prompt.md),
[references/prompts/refactor-prompt.md](references/prompts/refactor-prompt.md),
[references/prompts/teaching-prompt.md](references/prompts/teaching-prompt.md),
[references/prompts/portable-system-prompt.md](references/prompts/portable-system-prompt.md),
[references/templates/audit-report-template.md](references/templates/audit-report-template.md),
[references/templates/pr-comment-template.md](references/templates/pr-comment-template.md),
[references/templates/refactor-plan-template.md](references/templates/refactor-plan-template.md).

## Forms

Prefer Signal Forms on v22+ and typed reactive forms (`FormGroup` /
`FormControl`) before, never template-driven forms. Full API choice, both
examples and the checklist live in [references/forms.md](references/forms.md).

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-frontend](../rule-frontend/SKILL.md) - Frontend skill index
- [rule-styleguide](../rule-styleguide/SKILL.md) - Shared frontend standards
