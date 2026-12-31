# 306: Component file names and suffixes stay with naming guardrails and the rest with unicorn

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: styleguide, naming, file-tree, guardrails, unicorn, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

File names were judged in two places: `rule-styleguide-naming` owns the `file-naming` guardrail for component files, while `rule-toolchain-eslint` owns unicorn's `filename-case` rule for general casing. The naming plan adds `naming-file-suffix` for component suffixes and four code naming rules. Two answers crossed on whether naming also owns `filename-case`; the concrete split is that `file-naming` keeps the `_PascalCase` component rule, unicorn keeps the rest, and the skill documents the line so neither side hides the other.

## Decision

`rule-styleguide-naming` owns component file names and suffixes: `file-naming` checks the `_PascalCase.ext` component file name, and `naming-file-suffix` checks that a component file uses no suffix or one of `.consts`, `.helpers`, `.types` (tests in `__tests__/` skip). `rule-toolchain-eslint` keeps unicorn's `filename-case` for every other file name, with the repository config allowing camelCase, kebabCase and pascalCase; it does not duplicate the component `_` prefix or the suffix table. `rule-styleguide-file-tree` owns folder layout, barrels and structural prefixes, not file names. The three code naming rules (`naming-constants-upper-snake`, `naming-no-type-prefix`, `naming-boolean-prefix`) live in the naming skill and judge bindings, not file names.

A future rule that encodes the component naming convention goes to the naming skill; a rule that only enforces general casing stays in the ESLint config. `rule-styleguide-naming` is a baseline skill, so its rules apply on every check; rules that would be noisy on ordinary source (the Tier B boolean prefix rule) stay narrow and name a small set of boolean-looking bindings.

## Consequences

Component file names have one check for prefix and one for suffix, both in the naming skill; general file casing stays in ESLint and is tuned in one place. The four new naming rules add 4 baseline rules (100 total). A suffix added to the table needs a code change in `_file-suffix.js` and the skill table; a new naming convention needs a skill rule with this boundary in mind.

## What would end this

Unicorn gains awareness of the component folder convention, the naming skill stops being a baseline skill, or the suffix convention moves into `rule-styleguide-file-tree`.

## Alternatives Considered

1. Move `filename-case` into the naming skill (rejected: ESLint already runs it over every file and a guardrail would duplicate ESLint's config).
2. Drop `file-naming` and let unicorn handle component names (rejected: unicorn does not enforce the `_PascalCase` component convention).
3. Put suffix validation in `rule-styleguide-file-tree` (rejected: file-tree owns structure and barrels; naming owns the name and its suffix).
