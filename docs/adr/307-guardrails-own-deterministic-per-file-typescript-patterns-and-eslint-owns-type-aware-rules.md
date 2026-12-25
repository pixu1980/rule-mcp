# 307: Guardrails own deterministic per-file TypeScript patterns and ESLint owns type-aware rules

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: styleguide, typescript, guardrails, eslint, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The TypeScript skill adds four guardrails (`ts-no-non-null-assertion`,
`ts-no-unchecked-suppression`, `ts-no-record-string-unknown` and
`ts-no-inline-type-gymnastics`) while ESLint already owns type-aware checks.
`@typescript-eslint/no-explicit-any` and the existing `ts-no-explicit-any`
guardrail also judge `any`. A reader needs one line that decides where a future
TypeScript rule belongs and whether a second copy is allowed.

## Decision

The TypeScript skill owns deterministic patterns that a single file can judge
without a project program: `any`, double assertions, enums, non-null assertions,
unchecked suppressions, broad `Record<string, unknown>` defaults and deeply
nested conditional or mapped types. Its guardrails run on `.ts`, `.tsx`, `.mts`
and `.cts`, strip string and comment contents, and keep their unit and corpus
tests with the skill.

ESLint, configured by `rule-toolchain-eslint`, owns rules that need the TypeScript
compiler's type information: `no-floating-promises`, `no-misused-promises` and the
rules that require a program. It also owns general style rules that depend on
ESLint's plugin and config layer. A rule whose owner is ESLint is not copied into
a guardrail, and a deterministic file-local rule is not added to ESLint as a
second copy. For the existing overlap on `no-explicit-any`, the guardrail is the
standalone check and the ESLint example remains documented with the toolchain
skill; no new overlapping rule is added on either side.

A guardrail that needs project information is out of scope for the skill; the
compiler or ESLint reports it. A new TypeScript guardrail must stay
deterministic per file, pass its unit suite and report 100 percent on its corpus
pair before it is treated as blocking. `rule-styleguide-typescript` is a baseline
skill, so its guardrails run whenever a TypeScript file is checked.

## Consequences

The four new guardrails add 4 baseline rules (104 total) and raise the owned
count to 229 rules in 44 skill directories. The boundary is readable in both
skills: the TypeScript skill states it next to the guardrails and links
`rule-toolchain-eslint`. Future TypeScript lint work has one question to answer
first: can one file without a program decide it? If yes it is a guardrail; if
not it is ESLint.

## What would end this

ESLint can run the same per-file checks with no project program and the repository
drops standalone guardrails, or the TypeScript skill gains a rule that requires
type information and must delegate to the compiler service.

## Alternatives Considered

1. Move `ts-no-explicit-any` to ESLint only (rejected: guardrails must run on a
   single file without an ESLint installation, and the overlap is documented).
2. Add type-aware guardrails to the TypeScript skill (rejected: they need a
   compiler program and duplicate typescript-eslint).
3. Keep no written boundary (rejected: the next rule would be added on both sides
   again).
