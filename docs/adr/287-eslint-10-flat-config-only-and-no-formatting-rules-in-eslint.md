# 287: ESLint 10 flat config only and no formatting rules in ESLint

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: toolchain, eslint, config, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

ESLint 10 removed the .eslintrc system, so a legacy config is dead configuration the tool no longer reads. ESLint core also no longer ships formatting rules, while older guides still enable quotes, semi, indent and comma-dangle in the lint config.

## Decision

Require flat config in eslint.config.mjs on ESLint 10.16 with eslint-plugin-unicorn 80 and typescript-eslint 8. Migrate legacy configs with @eslint/migrate-config; keep FlatCompat from @eslint/eslintrc only for plugins that ship no flat config. Formatting belongs to Prettier or Biome, never to ESLint rules. Guard both decisions with eslint-no-eslintrc and eslint-no-formatting-rules, plus eslint-preset-required and eslint-suppression-reason.

## Consequences

A legacy .eslintrc file fails the guardrail with the migrator command named. A formatting rule in the ESLint config fails with the formatter boundary named. Two tools never fight over the same line: ESLint lints, the formatter formats.

## What would end this

A future ESLint release reintroduces formatting rules or reads .eslintrc again. A project standard moves formatting into the linter.

## Alternatives Considered

1. Keep .eslintrc as a fallback (rejected: ESLint 10 removed it). Let ESLint format alongside Prettier or Biome (rejected: two tools fight over the same line).
