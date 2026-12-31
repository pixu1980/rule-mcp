# 286: Biome 2.x policy fixes the config shape

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: toolchain, biome, config, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

Biome 2.x replaced the top-level organizeImports key with assist.actions.source.organizeImports and moved file selection to files.includes. The Biome skill still carried the 1.x shape, so a config copied from it breaks on install.

## Decision

Pin the policy to the 2.x line, schema 2.5.15 matching the install. Ship the config, CI and migration templates under skills/rule-toolchain-biome/assets/templates/. Guard the shape with four rules: biome-no-organize-imports, biome-files-includes, biome-no-linter-all and biome-schema-version.

**Amendment 2026-12-24 (Biome 2.6.11 alignment):** the pin moves from 2.5.15 to the installed 2.6.11 line. The template and skill use schema 2.6.11 and `linter.rules.preset: "recommended"`, because Biome 2.6 deprecates the `linter.rules.recommended` key. The `biome-schema-version` guardrail accepts only the 2.6.11 schema URL, so an older 2.x line fails too.

## Consequences

A copied template passes on Biome 2.5.x. A 1.x key fails the rule with the 2.x replacement named. The skill is a single source for config, migration and CI.

## What would end this

Biome drops a key these rules allow. A later major changes the config shape again.

## Alternatives Considered

1. Keep the 1.x example and note migration in prose (rejected: a copied config breaks). Support both lines (rejected: the schema cannot match two versions).
