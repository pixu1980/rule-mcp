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
guardrails: [bundler-no-public-secret, bundler-dev-not-exposed, bundler-target-declared, bundler-io-declared, bundler-sourcemap-policy]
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

## Choosing a formatter and a linter: Prettier, Biome, ESLint, dprint, oxfmt

Two different jobs that get confused. A **formatter** rewrites layout and never
changes meaning. A **linter** finds problems, and only some are about layout.

| Tool                   | Job                          | When it fits                                                       |
| ---------------------- | ---------------------------- | ------------------------------------------------------------------ |
| Prettier               | Formatter                    | The default answer. Widest ecosystem and editor support            |
| Biome                  | Formatter + linter           | One fast Rust binary instead of two tools; smaller rule set        |
| ESLint                 | Linter                       | The rules that catch bugs, not layout. Plugins for every framework |
| eslint-config-prettier | Peacekeeper                  | Turns off ESLint's layout rules so the two stop fighting           |
| ESLint Stylistic       | Formatting inside the linter | If you want one tool and already run ESLint                        |
| dprint                 | Formatter                    | Pluggable and configurable, Rust, smaller community                |
| oxfmt                  | Formatter                    | Very fast newcomer, part of the Oxc toolchain                      |
| Standard               | Formatter + linter           | Zero configuration, and no configuration                           |
| EditorConfig           | The layer underneath         | Indentation and line endings for editors that read nothing else    |
| husky + lint-staged    | Automation                   | Run both on staged files, at commit time                           |

**The rule-mcp default: Prettier for formatting, ESLint 10 flat config with
`eslint-plugin-unicorn` for linting, `eslint-config-prettier` between them, and
husky plus lint-staged to run them.** See ADR 018 and ADR 019 for why.

One gotcha worth knowing: line endings. Set `end_of_line` in `.editorconfig` and
`* text=auto eol=lf` in `.gitattributes`, or every Windows checkout produces a
diff nobody wrote.

The choice matters less than making it once and enforcing it in CI. A formatter
argument settled by a config file costs nothing; one settled per pull request
costs a review every time.

## See also

- [rule-devops-testing](../rule-devops-testing/SKILL.md) - Test configuration
- [rule-mcp](../rule/SKILL.md) - Central skill index
