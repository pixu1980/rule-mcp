---
name: rule-platform-library
description: >-
  Use when shaping an npm package: public API contract, exports map, dual ESM/CJS build, tree-shaking and semantic versioning.
tags:
  - "platform"
  - "library"
frameworks: [all]
guardrails:
  - library-changelog-generated
  - library-no-duplicate-file-tree
  - library-no-local-publish
  - library-no-stale-skill-id
  - library-owner-named
  - library-semver-language
---

# rule-platform-library - Library / Package Development with rule-mcp Principles

This skill owns the package surface: the public API contract, the `exports` map, the dual ESM/CJS build, tree-shaking and the monorepo consumer note. Publishing, changelogs, folder layout, workspaces, tests and JSDoc belong to their named owners.

## When to use

- Creating a reusable JavaScript/TypeScript library or SDK
- Designing a public API surface, `exports` map or deprecation policy
- Setting up dual ESM/CJS distribution and tree-shaking
- Consuming a local package from a pnpm workspace

## Core Rules

- **Public API is explicit** - every exported symbol is an intentional promise; keep internals under `_` and out of `exports`.
- **Semantic versioning** - breaking changes bump major, new features bump minor, fixes bump patch.
- **ES modules first** - CJS is provided for compatibility through the build.
- **Zero runtime dependencies** where possible - if needed, audit carefully.

The rest is owned by rule-styleguide-file-tree, rule-toolchain-pnpm, rule-process-tdd, rule-process-npm-release, rule-process-changelog, rule-styleguide-comments and rule-styleguide-typescript.

## Public API contract

Export deliberately from the barrel; each export is a compatibility promise. Deprecate before removal:

```js
// src/index.js - public API barrel
export { createStore } from "./_store.js";
export { defineComponent } from "./_component.js";
// NOT exported: _internal.js, _helpers.js, _scheduler.js

/**
 * @deprecated Use `createStore` instead. Will be removed in v3.
 * @param {string} name
 * @returns {object}
 */
export function makeStore(name) {
  return createStore(name);
}
```

## Package.json, exports map and dual build

Keep `types` before `default` inside each condition, and order `import` before `require` for the dual build:

```json
{
  "name": "@scope/package-name",
  "version": "1.0.0",
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.mts",
  "exports": {
    ".": {
      "import": { "types": "./dist/index.d.mts", "default": "./dist/index.mjs" },
      "require": { "types": "./dist/index.d.cts", "default": "./dist/index.cjs" }
    },
    "./utils": {
      "import": { "types": "./dist/utils.d.mts", "default": "./dist/utils.mjs" }
    }
  },
  "files": ["dist", "LICENSE", "README.md"],
  "sideEffects": false,
  "scripts": {
    "build": "node scripts/build.js && tsc --declaration --emitDeclarationOnly",
    "test": "node --test"
  }
}
```

```js
// scripts/build.js - real dual build
import { build } from "esbuild";

const shared = { entryPoints: ["src/index.js"], bundle: true, platform: "neutral" };

await Promise.all([build({ ...shared, outfile: "dist/index.mjs", format: "esm" }), build({ ...shared, outfile: "dist/index.cjs", format: "cjs" })]);
```

Sub-path exports keep consumer bundles small: expose `./utils`, `./types` or `./react` when large consumers should import only part of the library. Publishing the package is owned by [rule-process-npm-release](../rule-process-npm-release/SKILL.md).

## Tree-shaking and bundle size

- `sideEffects: false` lets bundlers drop unused exports.
- Above roughly 50 exports, prefer direct or sub-path imports over one large barrel to avoid circular references and keep tree-shaking effective.
- Never use side-effect imports such as `import "./setup"`; use explicit initialization.
- Cap gzipped weight with `size-limit` or `bundlesize`.

## Monorepo consumption

In a pnpm workspace, depend on the local package with `workspace:*`, then switch to a range before publishing:

```json
"dependencies": {
  "@scope/lib": "workspace:*"
}
```

Workspace configuration is owned by [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md); release publishing by [rule-process-npm-release](../rule-process-npm-release/SKILL.md).

## Owners

- Publishing: [rule-process-npm-release](../rule-process-npm-release/SKILL.md)
- Changelog: [rule-process-changelog](../rule-process-changelog/SKILL.md)
- File tree and barrel convention: [rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md)
- Workspaces and pnpm: [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md)
- Testing: [rule-process-tdd](../rule-process-tdd/SKILL.md)
- JSDoc: [rule-styleguide-comments](../rule-styleguide-comments/SKILL.md)
- Declarations and typing: [rule-styleguide-typescript](../rule-styleguide-typescript/SKILL.md)

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-platform](../rule-platform/SKILL.md) - Platform skill index
- [rule-process-changelog](../rule-process-changelog/SKILL.md) - generated changelog at release tags
- [rule-process-npm-release](../rule-process-npm-release/SKILL.md) - publishing, trusted publishing and release
- [rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md) - folder layout and the one-barrel-per-folder convention
- [rule-styleguide-comments](../rule-styleguide-comments/SKILL.md) - JSDoc policy and comment rules
- [rule-styleguide-typescript](../rule-styleguide-typescript/SKILL.md) - declaration typing and compiler configuration
- [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md) - workspaces and pnpm
- [rule-process-tdd](../rule-process-tdd/SKILL.md) - testing and coverage
