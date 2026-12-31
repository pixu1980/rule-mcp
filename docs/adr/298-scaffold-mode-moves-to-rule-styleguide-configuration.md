# 298: Scaffold mode moves to rule-styleguide-configuration

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: styleguide, configuration, scaffold, tool-surface, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The scaffold templates lived in `rule-styleguide/SKILL.md`, while `rule-styleguide-configuration` described the base project files. `rule_tool_styleguide mode=scaffold` returned those templates, the scaffold guardrail family loaded only for `rule-styleguide`, and `extractScaffoldSection` read that skill's body. Seven frontend skills pointed at the styleguide tool and listed a removed `.eslintrc.json` file. The split left templates, guardrails and the file policy in different skills, and the configuration skill's own scaffold instruction was false.

## Decision

`rule_tool_styleguide_configuration` owns `mode=scaffold` (all templates and `file=<name>`). `rule_tool_styleguide` no longer exposes the mode. The scaffold family gate in the guardrail registry loads `SCAFFOLD_GUARDRAILS` only for `rule-styleguide-configuration` in scaffold mode. The `## Project Scaffolding` template block moves verbatim to `rule-styleguide-configuration/SKILL.md`, and the parser reads that skill. Init prompts, frontend skill pointers and the configuration skill How-to-scaffold section name the new tool. `.gitattributes` (`* text=auto eol=lf` plus the binary list) and the health files join the base files; four scaffold rules join the family: `scaffold-gitattributes` and `scaffold-env-example` (Tier A), `scaffold-editorconfig-md` and `scaffold-no-eslintrc` (Tier B). The repository root `.gitattributes` also normalizes text to LF.

## Consequences

One skill owns the base-file description, the templates it returns and the rules that check them. Callers move from `rule_tool_styleguide mode=scaffold` to `rule_tool_styleguide_configuration mode=scaffold`; the old tool's schema loses the mode rather than keeping a divergent alias. The scaffold end-to-end test parses the configuration skill's section, the dedupe test keeps tsconfig/eslintrc/corepack documentation out of the prose, and the gitattributes test proves the repository file normalizes text to LF.

## What would end this

The scaffold surface returns to a general tool or becomes its own dedicated tool, or the configuration skill is renamed or folded into another owner.

## Alternatives Considered

1. Keep a `mode=scaffold` alias on `rule_tool_styleguide` that reads the configuration skill (rejected: two tools own one mode and diverge on the next edit).
2. Leave templates in `rule-styleguide` and only move the guardrail gate (rejected: the split ownership the move exists to remove).
3. Read both skills in the parser (rejected: one section, one owner, one place to edit).
