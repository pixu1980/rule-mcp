---
name: rule-styleguide-naming
description: >-
  Use when naming variables, functions, components, files and folders. Covers PascalCase, camelCase, UPPER_SNAKE_CASE, hooks, booleans, acronyms, plurals, file suffixes and import order.
tags:
  - "naming"
  - "conventions"
  - "file-tree"
  - "barrel"
  - "structure"
frameworks: [all]
guardrails:
  - file-naming
  - naming-boolean-prefix
  - naming-constants-upper-snake
  - naming-file-suffix
  - naming-no-type-prefix
---

# Naming and File Tree Conventions

## 1. Naming Conventions

### 1.1 Tokens

| Element                                        | Convention         | Example                                          |
| ---------------------------------------------- | ------------------ | ------------------------------------------------ |
| Variables                                      | `camelCase`        | `const userName = '';`                           |
| Functions (non-component)                      | `camelCase`        | `function fetchData() {}`                        |
| Functional components (return `html` template) | `PascalCase`       | `function TodoItem(todo) { return html\`...\` }` |
| Classes                                        | `PascalCase`       | `class TodoItem extends HTMLElement {}`          |
| Constants (all)                                | `UPPER_SNAKE_CASE` | `const MAX_RETRIES = 3;`                         |
| Custom element tag                             | `kebab-case`       | `customElements.define('todo-item', ...)`        |
| CSS custom properties                          | `--kebab-case`     | `--color-primary-500`                            |

```js
// ✅ CORRECT
const userName = "Alice";
const MAX_RETRIES = 3;

function fetchData(url) {
  /* ... */
}

function TodoItem(todo) {
  return html`<div>${todo.title}</div>`;
}

class TodoItem extends HTMLElement {
  static {
    customElements.define("todo-item", this);
  }
}

// ❌ VIOLATION
const UserName = "Alice";
const maxRetries = 3;
class todoItem extends HTMLElement {}
```

### 1.2 File Naming

| Context                                           | Convention             | Example                          |
| ------------------------------------------------- | ---------------------- | -------------------------------- |
| Component/file inside a folder (except `index.*`) | `_PascalCase.ext`      | `_TodoItem.js`, `_TodoItem.css`  |
| Barrel export file                                | `index.ext`            | `index.js`                       |
| Generic utility files (outside components)        | `kebab-case.ext`       | `api-client.js`, `date-utils.js` |
| Test files                                        | `_PascalCase.test.ext` | `_TodoItem.test.js`              |
| Entry point                                       | `index.ext`            | `index.js`, `index.html`         |

### 1.3 File Suffixes (inside component folders)

| Suffix         | Content                             | Example                |
| -------------- | ----------------------------------- | ---------------------- |
| `*.consts.js`  | Constants specific to the component | `_TodoItem.consts.js`  |
| `*.helpers.js` | Utility/helper functions            | `_TodoItem.helpers.js` |
| `*.types.js`   | Type definitions / JSDoc typedefs   | `_TodoItem.types.js`   |

A suffix not listed here is not a convention. Add a suffix to this table before using it in a file name; a one-off suffix such as `_TodoItem.v2.js` must not become a convention by accident.

---

### 1.4 Hooks and reactive functions

Hooks and reactive functions start with `use`: `useUser`, `useTodos`. The
prefix is reserved for callable hooks, as the [React rules of hooks](https://react.dev/reference/rules/rules-of-hooks)
and [Vue style guide](https://vuejs.org/style-guide/) require.

### 1.5 Booleans

A boolean name reads as a question: `isOpen`, `hasPermission`, `shouldRender`,
`canEdit`. A noun alone leaves the type to guess from context. Source:
[Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html).

### 1.6 Acronyms

Keep one casing per acronym: `UserId`, `HttpClient`, `userId`, never `ID` in one
place and `Id` in another. Source:
[Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html).

### 1.7 Plurals

A collection is plural and its element is singular: `todos` holds one `todo`.
Source: [Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript).

### 1.8 Abbreviations

Spell words out unless the abbreviation is the domain word itself: `button`,
not `btn`; `dialog`, not `dlg`. Source:
[Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html).

### 1.9 Types and interfaces

Types and interfaces carry no `I` or `T` prefix: `User`, not `IUser` or `TUser`.
Source: [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html).

## 2. Where the tree lives

The tree diagram, the seven structural rules, the barrel pattern and the scan
and fix guidance live in
[rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md). Keep these
small examples here for naming:

```text
src/components/TodoItem/
├── index.js
├── _TodoItem.js
└── __tests__/_TodoItem.test.js
```

## 3. Import Conventions

### 3.1 Import Paths

- Prefer path aliases when the project tooling supports them (Vite, webpack, TypeScript paths).
- Default alias: `@` maps to `src/` ([TypeScript `paths`](https://www.typescriptlang.org/tsconfig/#paths); module resolution follows [MDN modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)).

```js
// ✅ CORRECT: alias import
import { TodoItem } from "@components/TodoItem/index.js";
import { addTodo } from "@helpers/index.js";

// Also acceptable: relative imports for close-proximity files
import { appStore } from "../shared/index.js";
```

- When a project already has its own alias convention, follow the existing one.
- Fall back to relative paths if no alias tooling is configured.

### 3.2 Import Order

Organize imports with blank lines separating groups. The linter can order these
groups automatically; this list is the order it enforces:

1. Core engine / framework modules
2. Component imports
3. Helper / utility imports
4. Style imports
5. Side-effect imports (registrations)

```js
// 1. Core
import { Store, Signal, html } from "@core/index.js";

// 2. Components
import { TodoItem } from "@components/TodoItem/index.js";

// 3. Helpers
import { addTodo, toggleTodo } from "@helpers/index.js";
import { VISIBLE_FILTERS } from "@components/TodoList/_TodoList.consts.js";

// 4. Styles
import "@styles/index.css";
```

---

## 4. Quick Reference

```
┌────────────────────────────────────────────────────┐
│   PascalCase  ->  class, functional component,     │
│                  component file/folder             │
│   camelCase   ->  variable, function, property     │
│   UPPER_SNAKE ->  constant                         │
│   kebab-case  ->  custom element tag, generic file │
│   _ prefix    ->  non-index file inside a folder   │
│   index.*     ->  barrel export                    │
└────────────────────────────────────────────────────┘
```

---

## See also

- [rule-styleguide](../rule-styleguide/SKILL.md) - Style guides index
- [rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md) - Where files live, barrels and structural rules
- [rule-mcp](../rule/SKILL.md) - Central skill index
