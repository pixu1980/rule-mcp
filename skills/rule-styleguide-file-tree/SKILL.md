---
name: rule-styleguide-file-tree
description: >-
  Use when laying out a source tree: layouts, special folders, the underscore-barrel convention, component folders, what a barrel re-exports and monorepo folders. Covers the scan that reports drift and the fix that repairs it.
tags:
  - file-tree
  - barrel
  - naming
  - structure
  - components
  - convention
frameworks: [all]
guardrails:
  - barrel-exports-match-files
  - barrel-file-tree
  - component-export-check
  - component-file-prefix
  - component-folder-barrel
  - file-tree-depth
  - file-tree-dist-untouched
  - file-tree-orphan-stylesheet
  - file-tree-single-html-entry
  - file-tree-test-placement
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

## Layouts

Start with the smallest layout that keeps the project navigable.

### Flat layout

A small project uses one level of folders under `src/`: `components/`,
`helpers/`, `styles/` and `core/`. Add a folder only when it has a reason.

### Feature folders

A project with several domains groups files by feature. Each feature folder
owns its components, helpers and tests, such as `src/todo/`. Shared code moves
to `src/shared/`.

### When a layout stops paying

Change the layout when a feature imports another feature's internals, or when a
folder holds unrelated files. A folder nested deeper than its siblings is the
same signal. A folder more than four directories below `src/` is past the
agreed depth. The signal is coupling or a junk drawer, not the file count.

## Special folders

- `src/` holds source code. `public/` holds files served verbatim. Do not mix
  the two.
- `__tests__/` holds tests. Fixtures live beside the test that uses them.
- `dist/` and generated files are never edited by hand. A generated file
  carries a header that says it is generated.
- `src/index.html` is the single entry point HTML and lives inside `src/`
  (structural rule 6).

## Barrels and resolution

A barrel is the folder's public surface. `package.json#exports` is the same
idea at the package boundary: callers import the declared entry point, not a
file path inside the package. See the [Node packages and exports](https://nodejs.org/api/packages.html)
and [Node ESM](https://nodejs.org/api/esm.html) documentation.

The barrel must re-export exactly what the folder offers. The guardrail
`barrel-exports-match-files` checks that each export targets the matching
underscore-prefixed file; `barrel-file-tree` and `component-folder-barrel` check
that the barrel exists and exports something.

Aliases such as `@/` and relative imports are two answers to the same
resolution question. Prefer the alias when the tooling supports it and fall
back to relative paths when it does not. [TypeScript `paths`](https://www.typescriptlang.org/tsconfig/#paths)
defines the alias map; [MDN modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
describes module resolution.

### Barrel pattern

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

### Barrel exception

If a folder has only one meaningful export and no additional files, the barrel may be omitted and the file itself may serve as the entry point - but only for top-level or trivial cases. For components, always use the barrel pattern.

## Monorepo layout

A workspace names its applications `apps/` and its shared packages `packages/`.
Each app and package follows the same tree convention. Workspace and task
configuration belongs to [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md)
and [rule-toolchain-turborepo](../rule-toolchain-turborepo/SKILL.md); this skill
does not duplicate that configuration.

## Checking and fixing

`rule_tool_check` with `rule-styleguide-file-tree` reports the drift: a missing
barrel, an unprefixed component, an export that no longer matches its file, an
orphan stylesheet and a folder nested past the agreed depth.

The standalone scan uses the same core. Run `pnpm post-process` to report, or
`pnpm post-process --fix` to preview repairs. `pnpm post-process:fix` applies
them. The script is `scripts/fix/post-process/index.mjs`; its core entry points
are `scanFileTree` and `scanFileTreeAsync` in
`packages/mcp/core/file-tree/index.js`.

The fix renames an unprefixed component, creates a missing barrel and fills an
empty barrel. It never deletes a file and never guesses at an orphan
stylesheet: deletion and component creation are both plausible repairs, so a
person decides. `rule_tool_fix` does not run these repairs; it applies
deterministic guardrail fixes only (ADR 114).

Generate a component folder with `generateComponentFiles({ name, framework })`,
also exported by `packages/mcp/core/file-tree/index.js`. The default framework
is `vanilla` and the default base directory is `src/components`. It returns
`{ path, content }` entries; the caller writes the files.

## See also

- `rule-styleguide` - the styleguide hub these rules belong to
- `rule-styleguide-naming` - what a file is called, before what is inside it
- `rule-process-code-review` - where these rules are applied to someone else's change
