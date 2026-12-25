---
name: rule-styleguide-file-tree
description: >-
  Use when laying out a source tree: the underscore-barrel convention, where a component folder puts its index.js, which files carry the underscore prefix, and what a barrel must re-export. Covers the scan that finds the drift and the fix that repairs it.
tags:
  - file-tree
  - barrel
  - naming
  - structure
  - components
  - convention
frameworks: [all]
guardrails: [barrel-exports-match-files, barrel-file-tree, component-export-check, component-file-prefix, component-folder-barrel]
---

# rule-styleguide-file-tree - One concern per file, one barrel per folder

A component folder is a PascalCase directory holding an `index.js` barrel and
one underscore-prefixed file per concern. The barrel is the folder's public
API: a caller imports the folder, never a file inside it.

## The convention

- A component folder is named in PascalCase: `Button/`, `DataTable/`.
- Every component file inside it starts with an underscore: `_Button.jsx`.
- The folder carries an `index.js` that re-exports what the folder offers.
- A stylesheet sits beside the component it styles: `_Button.css`.
- A file that looks like a component but sits outside a component folder is
  either misplaced or misnamed; a lowercase or kebab-case file at the folder
  root is a utility and is left alone.

## Why the underscore

The prefix answers "is this the public API or the implementation" without
opening the file. `index.js` is what a caller imports; everything beside it is
internal to the folder, and the tooling can say so without a convention
document in someone's head.

## Standard project structure

The tree every rule-mcp project starts from. Each comment names the rule it
illustrates; the seven structural rules follow.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ project/                                                                │
│ ├── src/                                                                │
│ │   ├── index.html                <- Entry point HTML (only index.html) │
│ │   ├── index.js                  <- Entry point JS (main barrel)       │
│ │   │                                                                   │
│ │   ├── components/               <- UI components (PascalCase folders) │
│ │   │   ├── TodoList/                                                   │
│ │   │   │   ├── index.js          <- Barrel (no prefix)                 │
│ │   │   │   ├── _TodoList.js      <- Component (underscore prefix)      │
│ │   │   │   ├── _TodoList.css     <- Styles                             │
│ │   │   │   ├── _TodoList.consts.js                                     │
│ │   │   │   ├── _TodoList.helpers.js                                    │
│ │   │   │   └── __tests__/                                              │
│ │   │   │       ├── _TodoList.test.js                                   │
│ │   │   │       └── _TodoList.helpers.test.js                           │
│ │   │   │                                                               │
│ │   │   └── TodoItem/             <- Sibling of TodoList (same parent)  │
│ │   │       ├── index.js                                                │
│ │   │       ├── _TodoItem.js                                            │
│ │   │       ├── _TodoItem.css                                           │
│ │   │       └── __tests__/                                              │
│ │   │           └── _TodoItem.test.js                                   │
│ │   │                                                                   │
│ │   ├── core/                     <- Engine (kebab-case folder)         │
│ │   │   ├── index.js              <- Barrel                             │
│ │   │   ├── _signal.js            <- Underscore file                    │
│ │   │   └── _store.js                                                   │
│ │   │                                                                   │
│ │   ├── helpers/                  <- Utilities (kebab-case folder)      │
│ │   │   ├── index.js              <- Barrel                             │
│ │   │   ├── _addTodo.js           <- Underscore file                    │
│ │   │   ├── _formatDate.js                                              │
│ │   │   └── __tests__/                                                  │
│ │   │       └── _addTodo.test.js                                        │
│ │   │                                                                   │
│ │   └── styles/                   <- Global CSS (kebab-case folder)     │
│ │       ├── index.css             <- Barrel (imports all)               │
│ │       ├── _base.css                                                   │
│ │       └── _components.css                                             │
│ │                                                                       │
│ ├── .nvmrc                                                              │
│ ├── package.json                                                        │
│ ├── pnpm-lock.yaml                                                      │
│ └── README.md                                                           │
└─────────────────────────────────────────────────────────────────────────┘
```

## Structural rules

1. **Every component folder** must have an `index.js` barrel that re-exports the public API.
2. **All other files** inside a component folder MUST be prefixed with `_` (underscore).
3. **Non-component folders** (helpers, core, styles) with an `index.*` barrel also use the `_` prefix for non-index files.
4. **Test files** live in a `__tests__/` subfolder and use the `_` prefix.
5. **Sibling components** live in the same parent folder, not nested under each other (e.g. `TodoList/` and `TodoItem/` are siblings under `components/`).
6. **`index.html`** is the only entry point HTML and lives inside `src/`.
7. **Generic non-component files** (utility modules, config, standalone scripts) use `kebab-case.js` naming and live in the appropriate `kebab-case` folder.

## Barrel pattern

```js
// components/TodoItem/index.js
export { TodoItem } from "./_TodoItem.js";
export { TODO_ITEM_DEFAULTS } from "./_TodoItem.consts.js";
export { formatTodoTitle } from "./_TodoItem.helpers.js";
```

```js
// helpers/index.js
export { addTodo } from "./_addTodo.js";
export { formatDate } from "./_formatDate.js";
```

```css
/* styles/index.css */
@import "./_base.css";
@import "./_components.css";
```

## Barrel exception

If a folder has only one meaningful export and no additional files, the barrel may be omitted and the file itself may serve as the entry point - but only for top-level or trivial cases. For components, always use the barrel pattern.

## Checking and fixing

`rule_tool_check` with this skill reports the drift. The repairs - renaming an
unprefixed component, creating a missing barrel, filling an empty one from the
components beside it - are judgment calls the run makes from the report. An orphan
stylesheet is reported and never guessed at - deleting it and creating the
missing component are both plausible, and only a person knows which.

## See also

- `rule-styleguide` - the styleguide hub these rules belong to
- `rule-styleguide-naming` - what a file is called, before what is inside it
- `rule-process-code-review` - where these rules are applied to someone else's change
