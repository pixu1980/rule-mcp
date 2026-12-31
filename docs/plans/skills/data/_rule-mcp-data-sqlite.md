# rule-data-sqlite - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (six SQLite rules; leaf 0 findings). Index row `#63`.

Area: data, leaf. **243 lines**, one file, no auxiliary folders. Siblings:
`rule-data-sql`, `rule-data-postgresql`, `rule-data-mysql`, `rule-data-mongodb`,
`rule-data-duckdb`, `rule-data-indexed-db`, `rule-data-validation`, `rule-data`.

## Evidence base (measured 2026-10-21)

Shape: table of contents, DDL with constraints, migration-safe schema changes,
journal modes and transaction control, indexing, FTS, JSON, performance.

`inherits: [rule-data]` is declared. Two measured defects:

1. **No door:** `rule-data-sqlite` appears **zero times** in the `rule-mcp`
   dispatcher. The area router lists it, the central table does not.
2. **A version claim in two places:** the router table says "SQLite 3.45+" and
   the skill title says "SQLite 3.x".

What it states and nothing checks:

| Statement                                                                  | Enforced                         |
| -------------------------------------------------------------------------- | -------------------------------- |
| WAL is the default journal mode, and the comparison table says why         | **no**                           |
| `PRAGMA foreign_keys = ON` per connection: SQLite does not do it for you   | **no**                           |
| Set `busy_timeout`, or a concurrent write becomes an error                 | **no**                           |
| Migration-safe schema changes use the rebuild pattern, not `ALTER` guesses | **partly** by `migration-safety` |

The second is the classic SQLite trap: foreign keys are declared, respected by
the planner, and **off at runtime** unless the pragma runs on every connection.

## The five rules

| id                             | Rejects                                                                          | Tier | Today         |
| ------------------------------ | -------------------------------------------------------------------------------- | ---- | ------------- |
| `sqlite-foreign-keys-on`       | A connection opened with no `PRAGMA foreign_keys = ON`                           | B    | n/a           |
| `sqlite-busy-timeout`          | A connection with no busy timeout or a zero one                                  | B    | n/a           |
| `sqlite-wal-mode`              | A write-heavy setup left on the default rollback journal                         | B    | n/a           |
| `sqlite-version-single-source` | The same version stated in the title and in the router                           | B    | **red**       |
| `sqlite-owner-named`           | A section delegating generic SQL, pooling or migrations without naming the owner | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD), `rule-data-sql` (ORDER)

Feeds: `rule-data` (HARD)

Shared files: tests/fixtures/guardrail-corpus.mjs, tests/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the data family shape; area rules in the router, dialect rules
      in the leaf.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/data-sqlite/`: `clean/`, `foreign-keys-off/`,
      `no-busy-timeout/`, `rollback-journal/`, each with a one-line `README.md`.
- [x] Five `CORPUS` pairs bound to `rule-data-sqlite`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-data-sqlite/guardrails/`: five rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-data]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Doors and versions

- [x] `rule-mcp` dispatcher row.
- [x] One version claim; the other reference points at it.
- [x] Trim the generic SQL prose to a pointer at `rule-data-sql`.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-data-sqlite/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 131 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `sqlite-wal`.

The fixtures-first, implementation, and verification phases above include these
rules. They remain planned until those phase checkboxes close.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Doors and versions   | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-data-sqlite/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
pnpm census && pnpm census:check
pnpm lint
```

## Open notes

- Phase 4 complete: SQLite guardrail suite 12/12; corpus/routing/router-child
  11/11 (routing 80/101 and 98/101); SQLite leaf 0 findings and catalog 0 for
  the six rules; census current, lint exit 0 and `node --check` ok; no
  `typecheck` script exists.
- Phase 3 complete: dispatcher row in `skills/rule/SKILL.md`; title exact
  `SQLite 3.45+` (one version claim, settles the deferred
  `sql-version-single-source` finding from the data-sql plan, which now reports
  0 on this title); DDL, transaction control and backup/migration sections name
  `rule-data-sql` and the inherited `migration-safety`/`transaction-safety`
  rules (`sqlite-owner-named` cleared; SQLite leaf 0 findings, catalog 0 for
  the six SQLite rules).
- Phase 2 complete: six Tier B rules in `skills/rule-data-sqlite/guardrails/`
  (`sqlite-foreign-keys-on`, `sqlite-busy-timeout`, `sqlite-wal-mode`,
  `sqlite-version-single-source`, `sqlite-owner-named`, `sqlite-wal`) with
  `_data-sqlite-source.js`, `index.js` and frontmatter listing six while
  keeping `inherits: [rule-data]`; boundary comments separate
  `sqlite-wal-mode` (application connection setup) from retained backlog
  `sqlite-wal` (raw SQL setup/migration); inherited area rules not restated;
  corpus all six 1.00/1.00; no promotion step. Catalog scan: SQLite leaf 2 rules
  — `sqlite-version-single-source` 1 (`3.x` title floating finding, intentionally
  left for Phase 3) and `sqlite-owner-named` 3 sections (1. DDL Scripts, 2.
  Journal Modes & Transaction Control, 8. Backup & Migration); all other skills
  0 findings. Both are Phase 3 targets.
- Phase 1 complete: fixture trees `clean/`, `foreign-keys-off/`,
  `no-busy-timeout/`, `rollback-journal/`, `sqlite-version/`,
  `unnamed-owner/`, `sqlite-wal/` under
  `scripts/__tests__/fixtures/data-sqlite/` with one-line READMEs; six
  `CORPUS` pairs in `scripts/__tests__/fixtures/data-sqlite-corpus.mjs` for
  the five core ids and backlog `sqlite-wal`, spread into `_scores.fixture.mjs`;
  six red suites fail `rule not found` (tests 6, fail 6) and `_accuracy`
  reports the six ids invented/missed until Phase 2; inherited area rules get
  no duplicate fixtures.
- Phase 0 complete: ADR 334 adopts ADR 329/330 and amends the family reading
  for the embedded single-writer engine — `connection-pool` becomes
  per-connection pragma setup (`foreign_keys = ON`, `busy_timeout`, WAL) on
  every opened/reused connection; `transaction-safety` becomes short
  `BEGIN IMMEDIATE` write transactions with busy timeout; `migration-safety`
  becomes the table-rebuild pattern for unsupported column drops/renames;
  `parameterized-queries` applies directly. Six Tier B advisory rules, no
  promotion: `sqlite-foreign-keys-on`, `sqlite-busy-timeout`,
  `sqlite-wal-mode`, `sqlite-version-single-source`, `sqlite-owner-named`, plus
  retained backlog `sqlite-wal` as an extra rule with fixtures, corpus pair,
  suite and frontmatter; boundary comments between `sqlite-wal-mode` and
  `sqlite-wal` planned for Phase 2. Fixture paths corrected to
  `scripts/__tests__/fixtures/data-sqlite/` and corpus
  `data-sqlite-corpus.mjs`; suites under `packages/mcp/core`. Deferred
  `sql-version-single-source` finding on title `SQLite 3.x` (router version
  already stripped) and missing `rule-mcp` dispatcher row are Phase 3 targets.
- 243 lines is the healthiest size in the data area, and the three pragma rules
  are the highest-value rules in it: each one is a runtime behavior the schema
  cannot express.
- Three leaves in this area are missing from the dispatcher (sqlite, duckdb,
  indexed-db). The router plan carries the rows; this plan just notes that the
  door is missing, which is why the rule set is not the only output here.
