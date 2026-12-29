---
name: rule-toolchain
description: >-
  Use when configuring build tools, linters, or package managers to route to the correct toolchain skill. Covers Vite, Rspack, Parcel, Biome, ESLint, pnpm, Turborepo, Husky, Electron and Tauri.
tags:
  - "toolchain"
  - "build"
  - "vite"
  - "rspack"
  - "parcel"
  - "biome"
  - "eslint"
  - "pnpm"
  - "turborepo"
  - "husky"
  - "index"
frameworks: [all]
guardrails:
  - bundler-no-public-secret
  - bundler-dev-not-exposed
  - bundler-target-declared
  - bundler-io-declared
  - bundler-sourcemap-policy
  - router-dead-link
  - router-tool-name
  - router-child-listed
  - router-quick-selection
  - router-no-stale-name
  - router-tag-single-owner
---

# rule-toolchain - Toolchain Skills Index

## Available Skills

<!-- census:begin:route-table -->

| Skill                                                            | Tool                            | Frameworks        | Purpose                          |
| ---------------------------------------------------------------- | ------------------------------- | ----------------- | -------------------------------- |
| [rule-toolchain-biome](../rule-toolchain-biome/SKILL.md)         | `rule_tool_toolchain_biome`     | all               | Biome Linter & Formatter         |
| [rule-toolchain-electron](../rule-toolchain-electron/SKILL.md)   | `rule_tool_toolchain_electron`  | electron, desktop | Electron Desktop Runtime         |
| [rule-toolchain-eslint](../rule-toolchain-eslint/SKILL.md)       | `rule_tool_toolchain_eslint`    | all               | ESLint Configuration             |
| [rule-toolchain-husky](../rule-toolchain-husky/SKILL.md)         | `rule_tool_toolchain_husky`     | all               | Git Hooks & Commit Quality       |
| [rule-toolchain-parcel](../rule-toolchain-parcel/SKILL.md)       | `rule_tool_toolchain_parcel`    | all               | Parcel Bundler                   |
| [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md)           | `rule_tool_toolchain_pnpm`      | all               | pnpm Package Manager             |
| [rule-toolchain-rspack](../rule-toolchain-rspack/SKILL.md)       | `rule_tool_toolchain_rspack`    | all               | Rspack Build Toolchain           |
| [rule-toolchain-tauri](../rule-toolchain-tauri/SKILL.md)         | `rule_tool_toolchain_tauri`     | tauri, desktop    | Tauri Desktop Runtime            |
| [rule-toolchain-turborepo](../rule-toolchain-turborepo/SKILL.md) | `rule_tool_toolchain_turborepo` | all               | Turborepo Monorepo Orchestration |
| [rule-toolchain-vite](../rule-toolchain-vite/SKILL.md)           | `rule_tool_toolchain_vite`      | all               | Vite Build Toolchain             |

<!-- census:end:route-table -->

## Quick Selection Guide

```
Need a build tool?                      -> rule-toolchain-vite (default), rule-toolchain-rspack, or rule-toolchain-parcel
Need linting + formatting?              -> rule-toolchain-biome (fast, unified) or rule-toolchain-eslint (ESLint 10 + unicorn)
Need a package manager?                 -> rule-toolchain-pnpm
Need monorepo orchestration?            -> rule-toolchain-turborepo
Need Git hooks?                         -> rule-toolchain-husky
Need a desktop runtime?                 -> rule-toolchain-electron or rule-toolchain-tauri
```

## Choosing a formatter and a linter

A **formatter** rewrites layout and never changes meaning; a **linter** finds problems, and only some are layout. The tool-specific rules live in [rule-toolchain-biome](../rule-toolchain-biome/SKILL.md) and [rule-toolchain-eslint](../rule-toolchain-eslint/SKILL.md); do not repeat them here.

- **New project:** pick one formatter and one linter, and enforce both in CI.
- **Large ESLint ecosystem:** keep ESLint, and pair it with one formatter.
- **Willing to take the one-time formatting diff:** use Biome for both.

## Decision tree

Use the [toolchain decision tree](assets/templates/toolchain-decision-tree.md) for build tool, lint and format, package manager, monorepo, hooks and repository configuration.

## See also

- [rule-styleguide-configuration](../rule-styleguide-configuration/SKILL.md) - Base project configuration files
- [rule-styleguide-git](../rule-styleguide-git/SKILL.md) - Commit and hook rules
- [rule-devops-testing](../rule-devops-testing/SKILL.md) - Test configuration
- [rule-mcp](../rule/SKILL.md) - Central skill index
