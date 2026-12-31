# rule-data-duckdb - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (four DuckDB rules; DuckDB leaf 0 findings). Index row `#69`.

Area: data, leaf. **235 lines**, one file, no auxiliary folders. Siblings:
`rule-data-sql`, `rule-data-postgresql`, `rule-data-mysql`, `rule-data-mongodb`,
`rule-data-sqlite`, `rule-data-indexed-db`, `rule-data-validation`, `rule-data`.

## Evidence base (measured 2026-10-21)

Shape: installation and configuration, DuckDB-specific types, SQL extensions,
reading Parquet and CSV, analytics patterns, WASM in the browser, performance.

`inherits: [rule-data]` is declared. Two measured defects:

1. **No door:** zero rows in the `rule-mcp` dispatcher.
2. **A version claim in two places:** the router says "DuckDB 1+", the title
   says "DuckDB 1.x".

The area rules are relational-database rules applied to an analytical engine.
Three of the four fit (`connection-pool`, `parameterized-queries`,
`migration-safety`); `transaction-safety` fits less well, because the engine is
single-writer and the interesting failure is a long-running read starving a
write, not a lost transaction. Worth a sentence in the ADR rather than a silent
mismatch.

What it states and nothing checks:

| Statement                                                                 | Enforced |
| ------------------------------------------------------------------------- | -------- |
| DuckDB is analytical: do not treat it as an OLTP store                    | **no**   |
| Configuration pragmas belong in the connection setup, not in ad-hoc calls | **no**   |
| Read Parquet directly instead of importing into a table first             | **no**   |

## The four rules

| id                             | Rejects                                                                             | Tier | Today         |
| ------------------------------ | ----------------------------------------------------------------------------------- | ---- | ------------- |
| `duckdb-analytical-only`       | A point-write-per-request pattern, an auto-increment id, or a per-row `UPDATE` loop | B    | n/a           |
| `duckdb-pragma-at-connect`     | A setting applied ad-hoc instead of at connection setup                             | B    | n/a           |
| `duckdb-version-single-source` | The same version stated in the title and in the router                              | B    | **red**       |
| `duckdb-owner-named`           | A section delegating generic SQL or pooling without naming the owner                | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD), `rule-data-sql` (ORDER)

Feeds: `rule-data` (HARD)

Shared files: tests/fixtures/guardrail-corpus.mjs, tests/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the data family shape, including which of the four area rules
      do not translate to an analytical engine.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/data-duckdb/`: `clean/`, `oltp-pattern/`,
      `adhoc-pragma/`, `two-versions/`, each with a one-line `README.md`.
- [x] Four `CORPUS` pairs bound to `rule-data-duckdb`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-data-duckdb/guardrails/`: four rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-data]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Doors and shape

- [x] `rule-mcp` dispatcher row.
- [x] One version claim.
- [x] Keep the Parquet/CSV section and the WASM section: they are the reason the
      leaf exists. Trim the generic SQL to a pointer.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-data-duckdb/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Doors and shape      | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-data-duckdb/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
pnpm census && pnpm census:check
pnpm lint
```

## Open notes

- Phase 4 complete: DuckDB guardrail suite 8/8; corpus/routing/router-child
  11/11 (routing 80/101 and 98/101); DuckDB leaf 0 findings and catalog 0 for
  the four rules; census current, lint exit 0 and `node --check` ok; no
  `typecheck` script exists.
- Phase 3 complete: dispatcher row in `skills/rule/SKILL.md`; title
  `DuckDB 1.1` exact (single version claim); Parquet/CSV/JSON and browser/WASM
  sections kept (WASM section states the IndexedDB boundary; the
  `rule-data-indexed-db` plan still owes its side); Window Functions and CTE
  sections trimmed to pointers at `rule-data-sql`, Performance Tuning names
  `rule-data-sql` and inherited `connection-pool`; DuckDB leaf scan 0 findings
  (version and owner cleared); catalog 0 for the four DuckDB rules.
- Phase 2 complete: four Tier B rules in `skills/rule-data-duckdb/guardrails/`
  (`duckdb-analytical-only`, `duckdb-pragma-at-connect`,
  `duckdb-version-single-source`, `duckdb-owner-named`) with
  `_data-duckdb-source.js`, `index.js` and frontmatter listing four while
  keeping `inherits: [rule-data]`; inherited area rules not restated
  (`transaction-safety` semantics per ADR 331); corpus all four 1.00/1.00; no
  promotion step. Catalog scan: DuckDB leaf 2 rules — title `1.x` floating
  version (1) and three generic-SQL sections without owner (Window Functions &
  Analytics, CTEs, Performance Tuning); all other skills 0 findings. Both are
  Phase 3 trim targets.
- Phase 1 complete: fixture trees `clean/`, `oltp-pattern/`, `adhoc-pragma/`,
  `two-versions/`, `unnamed-owner/` under
  `scripts/__tests__/fixtures/data-duckdb/` with one-line READMEs; four
  `CORPUS` pairs in `scripts/__tests__/fixtures/data-duckdb-corpus.mjs`
  (`duckdb-analytical-only`, `duckdb-pragma-at-connect`,
  `duckdb-version-single-source`, `duckdb-owner-named`) spread into
  `_scores.fixture.mjs`; four red suites fail `rule not found` (tests 4, fail 4) and `_accuracy` reports the four ids invented/missed until Phase 2;
  inherited area rules get no duplicate fixtures.
- Phase 0 complete: ADR 331 adopts ADR 329/330 and amends the family shape for
  DuckDB — `connection-pool`, `parameterized-queries` and `migration-safety`
  apply directly; `transaction-safety` applies as single-writer read/checkpoint
  contention starving writes, not OLTP lost transactions; `inherits: [rule-data]`
  stays and no area rule is copied. Kept sections: Parquet/CSV/JSON direct
  import/export and browser/WASM analytics. Generic SQL trims to pointers to
  `rule-data-sql` and the inherited rule ids. WASM/IndexedDB boundary (analysis
  over files versus persistence) recorded for both leaves; the
  `rule-data-indexed-db` plan owes its side. Four Tier B advisory rules, no
  promotion: `duckdb-analytical-only`, `duckdb-pragma-at-connect`,
  `duckdb-version-single-source`, `duckdb-owner-named`. Fixtures paths are
  `scripts/__tests__/fixtures/data-duckdb/`; title `DuckDB 1.x` still triggers
  `sql-version-single-source` and is fixed in Phase 3.
- Four rules rather than six because an analytical engine has fewer correctness
  traps in the documented surface: the interesting ones are architectural
  (don't use it for OLTP), and an architectural rule is hard to check. The plan
  keeps the two that a pattern can catch instead of padding the set.
- DuckDB in the browser (WASM) overlaps `rule-data-indexed-db` on the "data in
  the client" question. The boundary: IndexedDB is persistence, DuckDB-WASM is
  analysis over files. Say it in both leaves.
