---
name: rule-toolchain-biome
description: >-
  Use when configuring Biome 2.x linter and formatter: config shape, assist import ordering,
  files and overrides, domains, CLI with --changed and --staged, migration from ESLint and
  Prettier, CI, editor setup, and when to choose Biome.
tags:
  - "biome"
  - "linter"
  - "formatter"
  - "toolchain"
  - "static-analysis"
  - "dx"
frameworks: [all]
guardrails: [biome-no-organize-imports, biome-files-includes, biome-no-linter-all, biome-schema-version]
---

# rule-toolchain-biome - Biome Linter & Formatter

## Overview

Biome is a unified linter and formatter for JavaScript, TypeScript, and JSON/JSX.
It replaces ESLint and Prettier with one fast binary written in Rust.
This skill pins the 2.6.11 line; 1.x keys are migration input, not current configuration.

## Configuration (biome.json, 2.6.x)

```json
{
  "$schema": "https://biomejs.dev/schemas/2.6.11/schema.json",
  "files": {
    "includes": ["**", "!**/dist", "!**/node_modules", "!**/coverage"]
  },
  "vcs": {
    "enabled": true,
    "clientKind": "git",
    "useIgnoreFile": true
  },
  "assist": {
    "enabled": true,
    "actions": {
      "source": {
        "organizeImports": "on"
      }
    }
  },
  "linter": {
    "enabled": true,
    "rules": {
      "preset": "recommended",
      "complexity": {
        "noUselessConstructor": "error"
      },
      "correctness": {
        "noUnusedVariables": "error"
      },
      "style": {
        "noNonNullAssertion": "warn",
        "useShorthandAssign": "error"
      }
    },
    "domains": {
      "react": "recommended",
      "next": "recommended",
      "test": "recommended"
    }
  },
  "overrides": [
    {
      "includes": ["**/*.test.{js,ts}"],
      "linter": {
        "rules": {
          "complexity": {
            "noUselessConstructor": "off"
          }
        }
      }
    }
  ],
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 120,
    "lineEnding": "lf"
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "double",
      "semicolons": "always",
      "trailingCommas": "all"
    }
  }
}
```

`$schema` matches the pinned 2.6.11 version, so the editor completes the keys that exist.

## Assist, files, overrides and domains

- `assist.enabled` is explicit, with `assist.actions.source.organizeImports` set to `"on"`
  for import ordering. The top-level `organizeImports` key is gone in 2.x.
- `files.includes` carries the inclusion and exclusion patterns. The removed `include` and
  `ignore` keys never appear.
- `vcs.useIgnoreFile` reuses `.gitignore` instead of duplicating patterns.
- `overrides` narrows rules for specific folders; tests are the usual case.
- `linter.rules.preset` is the base at `"recommended"` (the 2.5 `recommended` key is
  deprecated in 2.6); name only a few group overrides (`complexity`, `correctness`,
  `style`). Nursery rules enter only after an explicit decision, and `linter.rules.all`
  is gone in 2.x.
- `linter.domains` enables `react`, `next` and `test` where the project uses them.

## CLI commands

```bash
pnpm biome check src/             # lint + format check
pnpm biome check --write src/     # auto-fix
pnpm biome check --changed src/   # only files changed on the branch
pnpm biome check --staged src/    # only staged files
pnpm biome format --write src/    # format only
pnpm biome ci                     # CI mode, fails on issues
```

`--changed` compares against `vcs.defaultBranch`, so set it when the branch differs from the default.

## Migration from ESLint + Prettier

```bash
pnpm remove eslint prettier eslint-config-*
pnpm add -D @biomejs/biome
pnpm biome migrate --write               # upgrade biome.json to 2.x
pnpm biome migrate eslint --write        # convert the ESLint config
pnpm biome migrate prettier --write      # convert the Prettier config
pnpm biome migrate --include-inspired    # include inspired rules after review
```

## CI Integration

```yaml
lint:
  script:
    - pnpm install
    - pnpm biome ci
```

Run `pnpm biome check --write` locally before the commit; CI only checks.

## Editor integration

Install the official Biome LSP extension for the editor. Turn format on save on, so the
editor applies the same formatter the CLI checks.

## Choosing Biome

Choose Biome when one tool for lint and format is enough and speed matters. Biome is
Prettier-compatible for most formatting; verify a custom formatting edge before you drop
Prettier. Keep ESLint + Prettier when the project needs ESLint-only plugins or rule sets
Biome does not provide.

## See also

- [rule-toolchain-vite](../rule-toolchain-vite/SKILL.md) - Vite build tool
- [rule-mcp](../rule/SKILL.md) - Central skill index
