# 331: DuckDB adopts the data family shape with analytical-engine area rule limits

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: data, duckdb, analytics, skills, guardrails, family, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-data-duckdb` is the second data leaf, a 235-line standalone skill with no
guardrails or references and `inherits: [rule-data]`. The family shape is
already recorded (ADR 329) and the sibling SQL leaf fixes the Tier B
dual-detection design (ADR 330). DuckDB is an analytical, single-writer columnar
engine, so two leaf-specific questions remain: which inherited area rules
translate and how, and which sections justify the leaf. The measured version
drift persists too: the `rule-data` router row now names no version, while the
leaf title still says `DuckDB 1.x` (`sql-version-single-source` finding).

## Decision

`rule-data-duckdb` adopts ADR 329 and ADR 330 and amends ADR 329 for the
analytical-engine application:

- **Area rules.** `inherits: [rule-data]` stays and delivers all four area
  rules. `connection-pool`, `parameterized-queries` and `migration-safety`
  apply directly. `transaction-safety` applies to DuckDB's single-writer model
  as long-running read/checkpoint contention starving writes, not as an OLTP
  lost-transaction risk; the leaf names that reading instead of restating the
  rule, and no fifth area rule is added.
- **Kept sections.** Parquet/CSV/JSON direct import/export and browser/WASM
  analytics stay because they are the reason the leaf exists. Generic SQL
  duplicates become pointers to `rule-data-sql` and the inherited rule ids.
- **WASM boundary.** IndexedDB is client persistence; DuckDB-WASM is analysis
  over files. Both leaves state the boundary (the `rule-data-indexed-db` plan
  records its side).
- **Rules.** Four Tier B advisory rules with dual detection, no promotion:
  `duckdb-analytical-only`, `duckdb-pragma-at-connect`,
  `duckdb-version-single-source`, `duckdb-owner-named`. Fixtures live under
  `scripts/__tests__/fixtures/data-duckdb/` and corpus pairs in
  `data-duckdb-corpus.mjs`, not the stale `tests/fixtures/...` paths.
- **Version claim.** One claim, in this leaf's title. The title still states
  `DuckDB 1.x` and the `sql-version-single-source` finding stays on the plan
  until Phase 3 replaces the floating title with the single policy.

## Consequences

The second data leaf inherits the four area rules untouched and gains four
deterministic checks; the analytical semantics of `transaction-safety` are
recorded once in this ADR rather than silently mismatched. The boundary with
`rule-data-indexed-db` has a stated owner per client-side subject.

## What would end this

Plain `rule-data` no longer matches DuckDB, the area rules stop being
inherited, or DuckDB-WASM moves under the IndexedDB leaf.

## Alternatives Considered

1. Copy the area rules into DuckDB (rejected: ADR 329 keeps one owner).
2. Drop `transaction-safety` from DuckDB inheritance (rejected: the rule still
   guards contention; only its semantics narrow).
3. Treat DuckDB-WASM as IndexedDB persistence (rejected: analysis over files is
   not persistence).
