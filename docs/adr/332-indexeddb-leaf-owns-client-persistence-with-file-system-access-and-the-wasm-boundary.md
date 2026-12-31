# 332: IndexedDB leaf owns client persistence with File System Access and the WASM boundary

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: data, indexeddb, filesystem, storage, wasm, skills, guardrails, family, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-data-indexed-db` is the third data leaf, a 323-line standalone skill with
`inherits: [rule-data]`, no guardrails or references and no dispatcher row. The
plan asks two open questions: whether the File System Access material stays in
this leaf or becomes its own skill, and which side the leaf takes of the
WASM/IndexedDB boundary recorded in ADR 331. The family shape is ADR 329, the
Tier B design is ADR 330, and the measured owner-named finding is partially
red while the stale-skill-id check is clean.

## Decision

`rule-data-indexed-db` adopts ADR 329 and ADR 330 and records its side of the
ADR 331 boundary:

- **Area rules.** `inherits: [rule-data]` stays and delivers the four area
  rules without copies; this leaf adds only browser-persistence rules.
- **File System Access stays here.** IndexedDB persistence, File System Access
  API file handles and OPFS are one client-side storage subject with one
  browser permission model; no separate skill is created. The title and the
  `rule-data` router row name both technologies in Phase 3.
- **WASM boundary (owed by ADR 331).** IndexedDB is client persistence.
  File System Access and OPFS are client file access/storage. DuckDB-WASM is
  analysis over files, not persistence, and belongs to `rule-data-duckdb`.
- **Rules.** Six Tier B advisory rules with dual detection, no promotion:
  `idb-versioned-schema`, `idb-no-await-in-transaction`,
  `idb-quota-handled`, `idb-compound-index`, `idb-owner-named`,
  `idb-no-stale-skill-id`. Fixtures live under
  `scripts/__tests__/fixtures/data-indexed-db/` and corpus pairs in
  `data-indexed-db-corpus.mjs`; the plan's `tests/fixtures/...` paths and
  `src/core/...` suite paths are stale.
- **Worker pointer.** The worker usage section points at
  `rule-frontend-workers` in Phase 3 instead of restating worker policy;
  `idb-owner-named` accepts that owner or the inherited rule-data ids.

## Consequences

One client-storage leaf keeps both browser APIs and states the same boundary
DuckDB already recorded from its side. The leaf gains six deterministic checks
around its inherited rules without a family copy or a new skill.

## What would end this

The owner splits File System Access into its own skill, or the WASM boundary
moves analysis into IndexedDB.

## Alternatives Considered

1. Create a separate File System Access skill (rejected: one client-storage
   question and one permission model).
2. Leave the ADR 331 boundary one-sided on DuckDB (rejected: the dependency
   plan owes its side).
3. Duplicate the duckdb WASM material in this leaf (rejected: analysis over
   files belongs to `rule-data-duckdb`).
