# 334: SQLite adopts the data family shape with per-connection pragmas and single-writer limits

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: data, sqlite, embedded, wal, skills, guardrails, family, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-data-sqlite` is the next dialect leaf: 243 lines, one file, no
`guardrails/`, `inherits: [rule-data]`, and no dispatcher row. Its three
runtime-shaped statements (`PRAGMA foreign_keys = ON` per connection, a busy
timeout, WAL as the default journal mode) are checked by no rule, the router
table's version was already stripped in the SQL leaf plan while the title still
says `SQLite 3.x`, and the plan asks how the four SQL-shaped area rules apply
to an embedded single-file database with one writer. The family shape is ADR
329, the Tier B design ADR 330, and ADR 331/333 are the precedents for an
engine-specific reading.

## Decision

`rule-data-sqlite` adopts ADR 329 and ADR 330 and amends ADR 329 for the
embedded single-writer engine:

- **Area rules.** `inherits: [rule-data]` stays and delivers all four rules
  without copies. `connection-pool` translates to per-connection setup and
  lifecycle: an embedded file has no network pool, and every opened or reused
  connection must apply `PRAGMA foreign_keys = ON` and `busy_timeout`.
  `transaction-safety` translates to the single-writer model: `BEGIN IMMEDIATE`
  for write transactions, short transactions and a busy timeout so a concurrent
  write waits instead of failing with `SQLITE_BUSY`. `migration-safety`
  translates to the table-rebuild pattern because SQLite `ALTER TABLE` cannot
  drop or rename columns in place. `parameterized-queries` applies directly to
  prepared statements.
- **Rules.** Six Tier B advisory rules with dual detection, no promotion: five
  core `sqlite-foreign-keys-on`, `sqlite-busy-timeout`, `sqlite-wal-mode`,
  `sqlite-version-single-source`, `sqlite-owner-named`, plus the retained
  backlog `sqlite-wal` as an extra rule with fixtures, corpus pair, suite and
  frontmatter. Boundary comments in Phase 2 will separate `sqlite-wal-mode`
  from the retained `sqlite-wal` id. Fixtures live under
  `scripts/__tests__/fixtures/data-sqlite/` and corpus pairs in
  `data-sqlite-corpus.mjs`; the plan's `tests/fixtures/...` and `src/core/...`
  paths are stale.
- **Version and doors.** The leaf owns its version claim: the title `SQLite
3.x` is the deferred `sql-version-single-source` finding and is settled in
  Phase 3, when the missing `rule-mcp` dispatcher row is added and generic SQL
  prose trims to a pointer at `rule-data-sql`.
- **Existing findings.** `sqlite-owner-named` is partially red.

## Consequences

The local-first leaf inherits the same four area rules with embedded
single-writer semantics recorded once, and its pragma traps become deterministic
rules instead of prose. The retained `sqlite-wal` id closes in the same plan.

## What would end this

The owner moves SQLite under another area, drops `inherits: [rule-data]`, or
removes the local-first leaf in favour of `rule-data-duckdb`.

## Alternatives Considered

1. Copy the four area rules into SQLite (rejected: ADR 329 keeps one owner).
2. Treat SQLite like a server pool (rejected: an embedded single file has
   per-connection pragmas, not a network pool).
3. Ignore the retained `sqlite-wal` id (rejected: the standing owner decision
   adds it as an extra Tier B rule with fixtures and suite).
