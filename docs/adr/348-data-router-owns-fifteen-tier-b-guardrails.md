# 348: Data router owns fifteen Tier B guardrails

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: data, router, guardrails, routing, inheritance, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

ADR 329 settled the data family shape: `rule-data` owns four area safety
rules (`connection-pool`, `migration-safety`, `parameterized-queries`,
`transaction-safety`) and the seven database leaves inherit them through
`inherits: [rule-data]`; ADRs 331, 333 and 334 amend the family per engine.
ADR 330 set the Tier B advisory with dual detection design. The `rule-data`
router plan adds routing checks and carries five retained area backlog ids
(`no-select-star`, `query-limit`, `query-timeout`, `db-least-privilege`,
`migration-down`) which the standing owner decision implements as extra Tier B
rules. The plan's table counted ten while the backlog makes fifteen.

## Decision

`rule-data` owns fifteen Tier B advisory guardrails, no promotion:

- **Four area safety rules.** `connection-pool`, `migration-safety`,
  `parameterized-queries`, `transaction-safety` stay in the router and are
  inherited by the seven database leaves per ADR 329; no leaf copies them.
- **Six shared router rules.** `router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`. The generic checks reuse
  `GUARDRAIL_HELPERS.router`; tag ownership is single-owner and the router
  currently has `sql`/`nosql` collisions with leaves until Phase 3 trims its
  tags to `data`, `database`, `index`.
- **Five retained backlog rules.** `no-select-star`, `query-limit`,
  `query-timeout`, `db-least-privilege`, `migration-down` ship as extra Tier B
  advisory rules with their own fixtures, corpus pairs and suites. Boundaries
  named in comments: `no-select-star` flags generic query-builder star
  projections, while `sql-no-select-star` in `rule-data-sql` owns raw SQL
  `SELECT *`; `migration-down` flags a missing down/rollback path, while
  `migration-safety` owns lock and rollback safety on live migrations.
- **Known reds before Phase 3.** `router-quick-selection` flags the missing
  `rule-data-validation` Quick Selection line; `router-tag-single-owner`
  flags `sql`/`nosql`; both are paid down in Phase 3.
- **Fifteen total and paths.** Fixtures live under
  `scripts/__tests__/fixtures/data-router/` and corpus pairs in
  `scripts/__tests__/fixtures/data-router-corpus.mjs`; the plan's
  `tests/fixtures/...` and `src/core/...` paths are stale.

## Consequences

The data router keeps its inheritance floor and gains routing hygiene plus the
five retained area checks in one place; the total matches fifteen rule ids.
`router-quick-selection` and `router-tag-single-owner` make the two measured
router drifts enforceable before Phase 3.

## What would end this

The owner moves the shared router checks into `rule-process`, drops the data
inheritance model, or retires a retained backlog rule.

## Alternatives Considered

1. Keep ten and leave the five backlog ids unregistered (rejected: the
   standing owner decision implements every retained backlog id as Tier B).
2. Copy the four area rules into the database leaves (rejected: ADR 329 keeps
   one owner with `inherits: [rule-data]`).
3. Merge `no-select-star` into `sql-no-select-star` (rejected: the SQL leaf
   owns raw SQL text while the router rule covers generic query builders).
