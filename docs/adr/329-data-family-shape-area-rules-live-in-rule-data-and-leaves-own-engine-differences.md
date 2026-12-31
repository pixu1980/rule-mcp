# 329: Data family shape: area rules live in rule-data and leaves own engine differences

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: data, sql, family, skills, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

Stage 7 opens the data area. `rule-data` is the area router and already owns
four safety rules: `connection-pool`, `migration-safety`,
`parameterized-queries` and `transaction-safety`. Every data leaf declares
`inherits: [rule-data]`, so those four rules reach `rule-data-sql`,
`rule-data-postgresql`, `rule-data-mysql`, `rule-data-mongodb`,
`rule-data-sqlite`, `rule-data-duckdb`, `rule-data-indexed-db` and
`rule-data-validation` without copies. This is the structural pattern the
frontend leaves lacked, and it is the first data plan, so the family shape
needs its first record.

`rule-data-sql` is the dialect-neutral member (821 lines, one file, no
`guardrails/` or references): DDL templates, table design, indexing theory,
query optimisation, transactions, migrations and recipes. Two defects are
measured: a dependency version is stated in two places (router table
`SQLite 3.45+`/`DuckDB 1+` versus leaf titles `SQLite 3.x`/`DuckDB 1.x`), and
the migration/transaction prose restates the inherited rules.

## Decision

The data family has one shape:

- **Area rules live in `rule-data` and are inherited.** The four safety rules
  have one owner in `rule-data`; leaves keep `inherits: [rule-data]` and add
  only their own rules. A leaf never copies an area rule.
- **One leaf per engine, plus the dialect-neutral leaf and validation.**
  `rule-data-sql` owns dialect-neutral SQL fundamentals and shared DDL
  patterns. `rule-data-postgresql`, `rule-data-mysql`, `rule-data-mongodb`,
  `rule-data-sqlite`, `rule-data-duckdb` and `rule-data-indexed-db` own their
  engine's dialect, version and operational differences; `rule-data-validation`
  owns business-data validation schemas (email, phone, VAT, tax IDs, postal
  codes, IBAN). Shared DDL templates stay in `rule-data-sql` only when
  dialect-neutral; dialect leaves link them instead of copying.
- **Each dialect leaf owns its version claim.** A dependency version is stated
  once in the leaf that owns the engine (its title/version policy); the
  `rule-data` router table and other references point at the leaf instead of
  restating a concrete version. `sql-version-single-source` enforces the
  duplicate rule.
- **Trim.** `rule-data-sql` keeps SQL fundamentals plus pointers to the
  dialect leaves and to the inherited rule ids; prose restating a safety rule
  becomes a pointer to that rule id.
- **Doors.** The area router lists every leaf; the dispatcher indexes the
  leaves; `rule-data-sql` is listed from the start of the area sequence.

## Consequences

Four area rules reach nine data leaves from one owner with zero copies. Every
dialect leaf can link this decision for the family shape; SQL fundamentals stay
in the dialect-neutral leaf while engine specifics stay with their engine. The
version claim has one home and cannot drift between a router cell and a leaf
title.

## What would end this

The inheritance graph drops `inherits: [rule-data]`, or the owner merges the
dialect leaves into one skill.

## Alternatives Considered

1. Copy the four safety rules into each leaf (rejected: the frontend copies
   drifted; inheritance already works at runtime).
2. Give every dialect its own family ADR (rejected: one family shape, applied by
   each leaf).
3. Keep concrete versions in the router table as well as leaf titles (rejected:
   the measured drift is the bug this decision removes).
