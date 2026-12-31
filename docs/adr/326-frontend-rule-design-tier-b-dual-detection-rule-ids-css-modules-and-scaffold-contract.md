# 326: Frontend rule design: Tier B dual detection, rule-id check, CSS Modules verdict and scaffold contract

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: frontend, angular, react, vue, svelte, solidjs, guardrails, corpus, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The Angular leaf names eleven invented `guardrail-*` ids that no guardrails
folder exports, forbids CSS Modules while the engine's external-CSS rule
documents CSS Modules as allowed, and returns a 327-line scaffold block because
`## Guardrails (Testable Assertions)` prefix-matches the parser's end marker
before the real `## Project Scaffolding`. Its Core Rule 7 (standalone
components, no NgModules) has no rule anywhere, while it also restates five
shared core rules. The same defects repeat in sibling leaves, so the fix is an
area rule design, not a per-file edit.

## Decision

Frontend leaves adopt one rule design, all Tier B advisory with dual detection:

- **Dual detection.** Rules read the body with section and table parsing and,
  where they touch the catalog, the injected `fileList`, `ruleIds` or
  `context.ruleIds` counterpart. No rule needs a runtime or network.
- **Rule-id check.** A leaf that names a rule id in its body must reference an
  id some guardrails folder actually exports. Invented ids are either replaced
  by real ids or deleted with the checklist, and the section points at
  `rule-styleguide-css`, `-html`, `-a11y`, `-comments` instead.
- **CSS Modules verdict.** CSS Modules are allowed. The external-CSS owner
  already documents them: Angular `styleUrls`/`styleUrl`, Svelte `<style>`,
  CSS Modules (`*.module.css`) and plain imports for React/Solid. No leaf body
  may forbid CSS Modules, and Angular and React apply this verdict in the same
  pass.
- **Scaffold contract.** A `## Project Scaffolding` block is terminated by the
  next `## Guardrails` heading (exact heading match, not a prefix match such as
  `## Guardrails (Testable Assertions)`); the fix moves or renames the heading
  in Angular and the six other affected skills. A leaf without a scaffold block
  is accepted; a block whose parser slice runs to EOF is rejected.
- **Signature-mistake rule.** Every framework leaf owns at least one rule for
  the mistake its own framework punishes, beside its existing rules:
  Angular's `angular-no-ngmodule` (no `@NgModule` in a standalone-components
  codebase) beside the kept `angular-no-ngclass`.
- **Rules for Angular.** Seven Tier B rules: the kept `angular-no-ngclass` plus
  `angular-no-ngmodule`, `angular-guardrail-ids-real`,
  `angular-css-modules-consistent`, `angular-scaffold-terminated`,
  `angular-aux-served`, `angular-no-duplicate-core-rules`. Existing coverage is
  extended, not replaced. No promotion step exists for Tier B.
- **Fixtures and corpus.** Fixture trees live under
  `scripts/__tests__/fixtures/frontend-angular/`; shared pairs live in
  `frontend-angular-corpus.mjs` spread into the scores fixture, not in the
  ratcheted `guardrail-corpus.mjs` (the plan's `tests/fixtures/...` paths are
  stale).

## Amendment 2026-12-25: the example-code rule

`rule-frontend-workers` introduces one Tier B rule whose subject is shipped
example code, not a skill body: `workers-examples-pass-guardrails` checks that
the skill's runnable examples pass the catalog's own guardrails. This stays
Tier B advisory and uses the same dual detection: example code plus the
injected `fileList` and the catalog rule set. Because no gate previously saw
skill-local examples, its plan also wires example lint, fixes the three failing
example files and brings the `skills` suite into `all`; those are gates owned
by the workers plan, not a new blocking tier.

## Consequences

Invented rule ids fail the catalog check instead of surviving as checklist
prose. CSS Modules have one verdict across the area. The scaffold parser parses
a block by the exact heading, so the 327-line slice disappears. Every framework
leaf has at least one rule for its own signature mistake, starting with Angular's
standalone-component rule.

## What would end this

The frontend leaves no longer share a checklist or rule family, or the owner
rejects CSS Modules and changes the external-CSS engine rule instead.

## Alternatives Considered

1. Delete the Angular checklist without adding a rule-id check (rejected: the
   same copied defect lives in the Svelte leaf).
2. Forbid CSS Modules in both the engine and the leaves (rejected: the engine
   already allows framework-native imports, including CSS Modules).
3. Fix only the Angular scaffold block (rejected: six other skills carry the
   same prefix-match bug).
4. Promote the rules to Tier A (rejected: the plan fixes the set at Tier B
   advisory; no promotion step exists).
