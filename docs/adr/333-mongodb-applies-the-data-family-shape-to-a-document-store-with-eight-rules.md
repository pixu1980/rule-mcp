# 333: MongoDB applies the data family shape to a document store with eight rules

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: data, mongodb, document, nosql, skills, guardrails, family, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-data-mongodb` is the fourth data leaf, a 735-line standalone skill with
`inherits: [rule-data]`, no guardrails and no dispatcher row. It is the only
NoSQL leaf, and the four area rules were written for SQL. The plan asks for a
paragraph on how they translate to a document store and retains two backlog
ids (`mongo-projection`, `mongo-esr-index`) to implement as extra rules. The
family shape is ADR 329, the Tier B design ADR 330 and the nearest precedent
for engine-specific area-rule reading is ADR 331.

## Decision

`rule-data-mongodb` adopts ADR 329 and ADR 330 and amends ADR 329 for the
document store:

- **Area rules.** `inherits: [rule-data]` stays and delivers all four rules
  without copies. `connection-pool` applies to the normal driver-pool failure
  mode; `transaction-safety` applies to opt-in multi-document transactions as
  short atomic units rather than default writes; `migration-safety` translates
  to backward-compatible document-shape changes when the schema lives in the
  application; `parameterized-queries` protects filters from operator
  injection, and the leaf adds `mongodb-operator-injection` for the document
  syntax the SQL-shaped rule cannot see.
- **Kept material.** Schema design patterns and the embedding-versus-referencing
  decision matrix stay in the body; generic CRUD and aggregation tours become
  served references in Phase 3 (target ~350 body lines).
- **Rules.** Eight Tier B advisory rules with dual detection, no promotion:
  the six core `mongodb-no-unbounded-array`,
  `mongodb-index-matches-query`, `mongodb-embed-vs-reference`,
  `mongodb-operator-injection`, `mongodb-owner-named`,
  `mongodb-no-stale-skill-id`, plus the retained backlog
  `mongo-projection` and `mongo-esr-index` implemented as extra rules with
  fixtures, corpus pairs, suites and frontmatter. Fixtures live under
  `scripts/__tests__/fixtures/data-mongodb/` and corpus pairs in
  `data-mongodb-corpus.mjs`; the plan's `tests/fixtures/...` and
  `src/core/...` paths are stale.
- **Existing findings.** `mongodb-owner-named` is partially red; the stale
  skill id check is clean.

## Consequences

The document-store leaf inherits the same four area rules with its engine
semantics recorded once, and a SQL-shaped guarantee is supplemented rather
than duplicated by a Mongo-specific injection rule. The backlog ids close in
the same plan instead of waiting elsewhere.

## What would end this

The owner moves MongoDB under a different area, drops inheritance from
`rule-data`, or makes the two backlog ids separate plans.

## Alternatives Considered

1. Copy the four area rules into MongoDB (rejected: ADR 329 keeps one owner).
2. Rely on `parameterized-queries` for MongoDB filters (rejected: the SQL rule
   cannot see object-shaped filter injection).
3. Ignore the retained backlog ids (rejected: the standing owner decision adds
   them as extra Tier B rules with fixtures and suites).
