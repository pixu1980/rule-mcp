---
name: rule-platform-library
description: >-
  Use when developing reusable npm packages. Covers pnpm structure, public API design, TypeScript exports, dual CJS/ESM, and semantic versioning.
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

This skill covers **reusable code packages** published to pnpm or bundled into other projects.

## When to use rule-platform-library

- Creating a reusable JavaScript/TypeScript library
- Extracting shared logic from a monorepo into a package
- Publishing a component library, utility package, or SDK
- Setting up dual CJS/ESM distribution
- Establishing API surface contracts and deprecation policies

## Core Rules

This skill owns the package surface: the public API contract, the `exports` map and sub-path exports, the dual ESM/CJS build, tree-shaking and the monorepo consumer note.

- **Public API is explicit** - every exported symbol is intentional and documented.
- **Semantic versioning** - breaking changes bump major, new features bump minor, fixes bump patch.
- **ES modules first** - CJS provided via wrapper for compatibility.
- **Zero runtime dependencies** where possible - if needed, audit carefully.

The rest is owned by rule-styleguide-file-tree, rule-toolchain-pnpm, rule-process-tdd, rule-process-npm-release, rule-process-changelog and rule-styleguide-typescript.

## Tree-Shaking & Bundle Size

- **`sideEffects: false`** in package.json - enables bundlers to tree-shake unused exports
- **Barrel trade-off**: For large libraries (>50 exports), consider direct imports instead of barrel to avoid circular references and improve tree-shaking
- **No side-effect imports**: Never `import "./setup"` - use explicit initialization instead
- **Size budget**: Use `size-limit` or `bundlesize` to cap the library's gzipped weight

## Package.json Structure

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
      "import": {
        "types": "./dist/index.d.mts",
        "default": "./dist/index.mjs"
      },
      "require": {
        "types": "./dist/index.d.cts",
        "default": "./dist/index.cjs"
      }
    },
    "./utils": {
      "import": {
        "types": "./dist/utils.d.mts",
        "default": "./dist/utils.mjs"
      }
    }
  },
  "files": ["dist", "CHANGELOG.md", "LICENSE", "README.md"],
  "sideEffects": false,
  "scripts": {
    "build": "node scripts/build.js && tsc --declaration --emitDeclarationOnly",
    "test": "node --test",
    "prepublishOnly": "pnpm build && pnpm test"
  }
}
```

### Sub-path Exports

For larger libraries, expose sub-paths so consumers import only what they need:

```json
"exports": {
  ".": { ... },
  "./react": { ... },
  "./utils": { ... },
  "./types": { ... }
}
```

This enables `import { useStore } from "@scope/lib/react"` without pulling in the full library.

## Monorepo Integration

When a package is consumed from a workspace, depend on it with the `workspace:*`
protocol in the consumer's `package.json`:

```json
// In dependent package's package.json:
"dependencies": {
  "@scope/lib": "workspace:*"
}
```

Use `workspace:*` for local development and switch to a range before publishing.
Workspace configuration is owned by [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md)
and release publishing by [rule-process-npm-release](../rule-process-npm-release/SKILL.md).

## Public API Contract

### Public API barrel

```js
// src/index.js - public API barrel
// Only re-export what consumers should use.
// Everything else stays private via underscore prefix.

export { createStore } from "./_store.js";
export { defineComponent } from "./_component.js";
export { html, render } from "./_template.js";

// NOT exported: _internal.js, _helpers.js, _scheduler.js
```

### Deprecation Policy

```js
// Use @deprecated JSDoc tag with migration path
/**
 * @deprecated Use `createStore` instead. Will be removed in v3.
 * @param {string} name
 * @returns {object}
 */
export function makeStore(name) {
  return createStore(name);
}
```

## Build (Dual ESM/CJS)

Use a simple build script or tsup/microbundle:

```js
// scripts/build.js
import { build } from "esbuild";

await Promise.all([
  build({
    entryPoints: ["src/index.js"],
    outfile: "dist/index.mjs",
    format: "esm",
    bundle: true,
    platform: "neutral",
  }),
  build({
    entryPoints: ["src/index.js"],
    outfile: "dist/index.cjs",
    format: "cjs",
    bundle: true,
    platform: "neutral",
  }),
]);
```

## Testing

Testing and coverage are owned by [rule-process-tdd](../rule-process-tdd/SKILL.md);
this skill keeps the public API contract and the build.

## Owners

- Publishing: [rule-process-npm-release](../rule-process-npm-release/SKILL.md)
- Changelog: [rule-process-changelog](../rule-process-changelog/SKILL.md)
- File tree and barrel convention: [rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md)
- Workspaces and pnpm: [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md)
- Testing: [rule-process-tdd](../rule-process-tdd/SKILL.md)
- JSDoc and declarations: [rule-styleguide-typescript](../rule-styleguide-typescript/SKILL.md)

## Quick Reference

```
┌──────────────────────────────────────────────────────────────┐
│  Structure:  src/   dist/   CHANGELOG.md   LICENSE           │
│  API:        index.js barrel, _internal.js private           │
│  Format:     ESM (dist/index.mjs) + CJS (dist/index.cjs)     │
│  Build:      esbuild / tsup / microbundle                    │
│  Test:       owned by rule-process-tdd                       │
│  Version:    semver, CHANGELOG.md per release                │
│  Publish:    owned by rule-process-npm-release               │
│  Deps:       zero runtime preferred, audit before adding     │
└──────────────────────────────────────────────────────────────┘
```

---

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-platform](../rule-platform/SKILL.md) - Platform skill index
- [rule-process-changelog](../rule-process-changelog/SKILL.md) - Changelog generated from the commits at release tags
- [rule-process-npm-release](../rule-process-npm-release/SKILL.md) - publishing, trusted publishing and release
- [rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md) - folder layout and the one-barrel-per-folder convention
- [rule-styleguide-typescript](../rule-styleguide-typescript/SKILL.md) - JSDoc and declaration typing
- [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md) - workspaces and pnpm
- [rule-process-tdd](../rule-process-tdd/SKILL.md) - testing and coverage
