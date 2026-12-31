# 347: Backend router owns thirteen Tier B guardrails

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: backend, router, guardrails, routing, inheritance, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

ADR 335 settled the backend family shape: `rule-backend` owns the six HTTP
hardening rules (`cors-explicit`, `error-exposure`, `helmet-headers`,
`input-validation`, `rate-limiting`, `sql-injection`) and every backend leaf
inherits them through `inherits: [rule-backend]`. ADR 336 set the Tier B
advisory with dual detection pattern. The `rule-backend` router plan adds
routing checks for this router and asks for an area decision on their design;
the plan's heading and two boxes said twelve while its table lists thirteen.

## Decision

`rule-backend` owns thirteen Tier B advisory guardrails, no promotion:

- **Six HTTP safety floor rules.** `cors-explicit`, `error-exposure`,
  `helmet-headers`, `input-validation`, `rate-limiting`, `sql-injection` stay
  in the router and are inherited by the eight backend leaves per ADR 335; no
  leaf copies them.
- **Six shared router rules.** `router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name` and
  `router-tag-single-owner` (a subject tag claimed by the router and a leaf
  must have one owner; the router reserves `umbrella`). The generic checks
  reuse `GUARDRAIL_HELPERS.router` from the shared core helper.
- **One cross-area row rule.** `backend-no-cross-area-rows` rejects a route
  row for a skill another area owns; the current four `rule-data-*` rows are
  red until Phase 3 replaces them with one pointer to `rule-data`.
- **Quick Selection.** `router-quick-selection` is registered among the
  thirteen even though the current router body has no Quick Selection section;
  its corpus uses synthetic router content and the live router stays clean
  until a quick list exists.
- **Count and paths.** Thirteen rules total. Fixtures live under
  `scripts/__tests__/fixtures/backend-router/` and corpus pairs in
  `scripts/__tests__/fixtures/backend-router-corpus.mjs`; the plan's
  `tests/fixtures/...` and `src/core/...` paths are stale.

## Consequences

The backend router owns its HTTP floor plus routing hygiene in one place,
leaves keep the inheritance model, and the plan count matches the thirteen
rule ids. `backend-no-cross-area-rows` makes the four data rows a measured
drift rather than a note.

## What would end this

The owner moves the shared router checks into `rule-process`, drops the
inheritance model, or a leaf owns its own HTTP hardening rules.

## Alternatives Considered

1. Keep twelve and omit `router-quick-selection` (rejected: the owner decided
   all thirteen ids in the table are implemented).
2. Move the six HTTP rules into the leaves (rejected: ADR 335 keeps one owner
   in the router with `inherits: [rule-backend]`).
3. Drop `backend-no-cross-area-rows` and rely on prose (rejected: the four
   data rows are a measured cross-area drift).
