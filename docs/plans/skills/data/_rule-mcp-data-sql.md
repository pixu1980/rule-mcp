# rule-data-sql - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (six SQL rules; SQLite/DuckDB version findings deferred to their plans). Index row `#64`.

Area: data, leaf. It is the dialect-neutral member of the area and the largest
file in it (**821 lines**). Siblings: `rule-data-postgresql`, `rule-data-mysql`,
`rule-data-mongodb`, `rule-data-sqlite`, `rule-data-duckdb`,
`rule-data-indexed-db`, `rule-data-validation`, and `rule-data` (the router).

## Evidence base (measured 2026-10-21)

821 lines, one file, no `guardrails/`, no auxiliary folders. Shape: a table of
contents, then DDL scripts, table design patterns, indexing theory, transactions,
migrations, and query patterns.

The data area behaves differently from every area planned so far, and it is
better for it: the leaves declare `inherits: [rule-data]` and inherit the four
area rules (`connection-pool`, `migration-safety`, `parameterized-queries`,
`transaction-safety`). Verified by running the engine: a string-concatenated
query fails `parameterized-queries` when checked as `rule-data-sql`. This leaf
therefore adds **dialect-neutral rules only**; the safety set is already in
place above it.

Two measured defects:

1. **A version claim in two places.** The router table says SQLite 3.45+ and
   DuckDB 1+, while those skills' own titles say 3.x and 1.x. The version of a
   dependency stated twice drifts twice.
2. **Duplication with the four area rules.** `migration-safety`,
   `transaction-safety` and `parameterized-queries` state principles in code
   form; the body restates the same principles as prose in its migration and
   transaction sections. One owner per principle, and it is the rule.

## The six rules

| id                          | Rejects                                                                             | Tier | Today                                |
| --------------------------- | ----------------------------------------------------------------------------------- | ---- | ------------------------------------ |
| `sql-no-select-star`        | `SELECT *` in application code, as opposed to an ad-hoc query                       | B    | n/a                                  |
| `sql-migration-reversible`  | A migration with no down path or no locking consideration                           | B    | n/a                                  |
| `sql-index-foreign-key`     | A foreign key with no index behind it                                               | B    | partly covered by `migration-safety` |
| `sql-version-single-source` | The same dependency version stated in the title and in the router                   | B    | **red**: SQLite and DuckDB           |
| `sql-owner-named`           | A section delegating dialect specifics or the safety rules without naming the owner | B    | partially red                        |
| `sql-no-stale-skill-id`     | A `rule-mcp-...` id with no skill directory                                         | B    | clean                                |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-data` (HARD)

Shared files: tests/fixtures/guardrail-corpus.mjs, tests/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the data family shape. **Area rules live in `rule-data` and are
      inherited**; a leaf owns only what its engine does differently. This is
      the pattern the frontend leaves should have used instead of copying
      (ADR 329, naming the dialect-leaf split and per-leaf version ownership).
- [x] ADR (area): the rule design, Tier B, dual detection (ADR 330, six rules).

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/data-sql/`: `clean/`, `select-star/`,
      `irreversible-migration/`, `unindexed-fk/`, `two-versions/`, each with a
      one-line `README.md`.
- [x] Six `CORPUS` pairs bound to `rule-data-sql`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-data-sql/guardrails/`: six rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists the six; `inherits: [rule-data]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Trim

- [x] The migration and transaction prose that restates an inherited rule
      becomes a pointer to the rule id.
- [x] The version claims move to one place; the other references it.
- [x] DDL templates that exist identically in four dialect leaves stay here
      only if they are dialect-neutral, and the dialect leaves link them.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-data-sql/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Trim                 | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-data-sql/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
pnpm census && pnpm census:check
pnpm lint
```

## Open notes

- Phase 0 complete: ADR 329 records the data family shape — area rules live in
  `rule-data` and are inherited (`inherits: [rule-data]`), one leaf per engine
  plus `rule-data-sql` dialect-neutral fundamentals and `rule-data-validation`;
  each dialect leaf owns its version claim and shared DDL stays here only when
  dialect-neutral. ADR 330 records six Tier B advisory rules (no
  `SELECT *`, reversible migrations, indexed foreign key, version single source,
  owner named, no stale skill id) with dual detection and no promotion. No
  retained backlog section exists in this plan.
- Re-measured state: body 821 lines, one file, no `guardrails/` or
  `references/`; `inherits: [rule-data]` already delivers four area rules;
  version duplication observed (router SQLite 3.45+/DuckDB 1+ vs leaf titles
  3.x/1.x).
- Phase 4 complete: SQL guardrail suite 12/12 (six rule suites);
  corpus/routing/router-child 11/11 (routing 80/101 and 98/101); SQL leaf 0
  findings; catalog 2 `sql-version-single-source` findings on SQLite/DuckDB
  titles deferred to their plans; census current, lint exit 0 and
  `node --check` ok; no `typecheck` script exists.
- Phase 3 complete: Transaction Management, Migration Patterns and Migration
  Verification now point at inherited `transaction-safety`/`migration-safety`
  rule ids (SQL leaf `sql-owner-named` cleared; leaf scan 0 findings); SQL leaf
  has no numeric version claim, router table rows for SQLite/DuckDB no longer
  restate `3.45+`/`1+` (dialect leaves own their version claims); remaining
  catalog findings `sql-version-single-source` on SQLite 3.x and DuckDB 1.x
  leaf titles recorded for their own plans, not edited here. DDL templates
  staying dialect-neutral in this leaf: CREATE TABLE Standard/Junction/
  Hierarchical, ALTER TABLE Common Operations, DROP TABLE Safe Patterns;
  PostgreSQL, MySQL, SQLite and DuckDB leaves owe links to those templates when
  reusing them (re-measure found no byte-identical DDL block copies now; no
  dialect leaf edited in this phase).
- Phase 2 complete: six Tier B rules under `skills/rule-data-sql/guardrails/`
  (`sql-no-select-star`, `sql-migration-reversible`,
  `sql-index-foreign-key`, `sql-version-single-source`, `sql-owner-named`,
  `sql-no-stale-skill-id` catalog-wide) with `_data-sql-source.js` helper,
  `index.js` and frontmatter listing six while keeping
  `inherits: [rule-data]`; no inherited area rule restated; corpus all six
  1.00/1.00; no promotion step. Catalog scan: SQL leaf 3 owner-named sections
  (Transaction Management, Migration Patterns and one dialect/safety section)
  and SQLite/DuckDB floating title versions (2 files) — both Phase 3 trim
  targets; all other rules 0. Census 353 rules in 62 skill directories.
- Phase 1 complete: seven fixture trees under
  `scripts/__tests__/fixtures/data-sql/` (`clean`, `select-star`,
  `irreversible-migration`, `unindexed-fk`, `two-versions`, `unnamed-owner`,
  `stale-skill-id`); `data-sql-corpus.mjs` with six CORPUS pairs (twelve
  entries) spread into the scores fixture; six red suites failing `rule not
found`; inherited area rules get no new fixtures/copies.
- Path corrections: fixture trees live under
  `scripts/__tests__/fixtures/data-sql/`; shared pairs live in
  `data-sql-corpus.mjs` spread into the scores fixture, not the ratcheted
  `guardrail-corpus.mjs`; verification gates use `packages/mcp/core/...`.
- 821 lines with a table of contents is a book. The trim target is the SQL
  fundamentals plus pointers, and the dialect scripts move to the dialect leaves
  that own them.
- The inheritance here is the catalog's best structural example and it is worth
  naming in the area ADR: four rules, one owner, seven inheritors, zero copies.
- No dangling references were found in this area: unlike the frontend and meta
  leaves, the data skills do not cite `rule-styleguide -> *.md`. The area is
  cleaner than its siblings and the plan is correspondingly smaller.
