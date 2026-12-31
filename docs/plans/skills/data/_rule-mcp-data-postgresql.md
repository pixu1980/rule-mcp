# rule-data-postgresql - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (seven PostgreSQL rules; leaf 0 findings). Index row `#65`.

Area: data, leaf. **736 lines**, one file, no auxiliary folders. Siblings:
`rule-data-sql` (dialect-neutral rules), `rule-data-mysql`, `rule-data-mongodb`,
`rule-data-sqlite`, `rule-data-duckdb`, `rule-data-indexed-db`,
`rule-data-validation`, and `rule-data`.

## Evidence base (measured 2026-10-21)

Shape: table of contents, DDL with every PostgreSQL feature, indexing strategy,
JSONB, partitioning, replication, transactions, migrations, performance.

`inherits: [rule-data]` is declared, so the four area rules
(`connection-pool`, `migration-safety`, `parameterized-queries`,
`transaction-safety`) reach this leaf - verified by running the engine on a
concatenated query. The leaf adds only PostgreSQL-specific rules.

What it states and nothing checks:

| Statement in the body                                         | Enforced |
| ------------------------------------------------------------- | -------- |
| "Foreign-key indexing rule" - every FK gets an index          | **no**   |
| JSONB is for shape-shifting data, not for relational modeling | **no**   |
| Timestamp and identifier choices (identity over serial)       | **no**   |
| Partitioning needs a key chosen before the first row          | **no**   |

The first is the one worth encoding: an unindexed foreign key is the most common
performance mistake in a PostgreSQL schema, it is stated in bold in this leaf,
and `migration-safety` does not look for it.

## The six rules

| id                                | Rejects                                                                          | Tier | Today         |
| --------------------------------- | -------------------------------------------------------------------------------- | ---- | ------------- |
| `postgresql-index-foreign-key`    | A `REFERENCES` column with no index in the same migration                        | B    | n/a           |
| `postgresql-no-serial`            | `serial` / `bigserial` where `identity` is available                             | B    | n/a           |
| `postgresql-jsonb-not-relational` | A JSONB column replacing a table with more than one row per record               | B    | n/a           |
| `postgresql-partition-key-first`  | A `PARTITION BY` added after the table has data                                  | B    | n/a           |
| `postgresql-owner-named`          | A section delegating generic SQL, migrations or pooling without naming the owner | B    | partially red |
| `postgresql-no-stale-skill-id`    | A `rule-mcp-...` id with no skill directory                                      | B    | clean         |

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

- [x] `tests/fixtures/data-postgresql/`: `clean/`, `unindexed-fk/`,
      `serial-ids/`, `jsonb-as-tables/`, each with a one-line `README.md`.
- [x] Six `CORPUS` pairs bound to `rule-data-postgresql`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-data-postgresql/guardrails/`: six rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-data]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Trim

- [x] Generic DDL and transaction prose becomes a pointer to `rule-data-sql` and
      to the inherited rule ids.
- [x] Keep: indexing strategy, JSONB discipline, partitioning, replication.
- [x] Target ~350 lines.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-data-postgresql/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 131 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `index-on-fk`.

The fixtures-first, implementation, and verification phases above include these
rules. They remain planned until those phase checkboxes close.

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
node --import ./scripts/alias-hook.mjs --test skills/rule-data-postgresql/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
pnpm census && pnpm census:check
pnpm lint
```

## Open notes

- Phase 4 complete: PostgreSQL guardrail suite 14/14; corpus/routing/router-child
  11/11 (routing 80/101 and 98/101); PostgreSQL leaf 0 findings and catalog 0
  for the seven rules; census current, lint exit 0 and `node --check` ok; no
  `typecheck` script exists.
- Phase 3 complete: body measured 323 lines (was 744): header/title/TOC 47,
  DDL 11, indexing strategy 80, partitioning 29, JSONB 60, full-text 8,
  connection 11, performance 10, replication 13, maintenance 9, PL/pgSQL 9,
  migration 12, security 11, PostgreSQL 18 note 6, see also 7; target ~350.
  Generic DDL/transactions point at `rule-data-sql` plus inherited
  `migration-safety`/`transaction-safety`; indexing strategy, JSONB discipline,
  partitioning and replication stay in the body. Detail moved to served
  references `references/ddl.md`, `references/operations.md`,
  `references/plpgsql.md`, `references/migration.md` (references index 20→21,
  resources 206→207; README/CLAUDE synced). Section 6 names inherited
  `connection-pool`; section 11 names `migration-safety` + `rule-data-sql`;
  owner findings cleared (leaf 0 findings, catalog 0); credentials in
  connection/replication examples sanitized.
- Phase 2 complete: seven Tier B rules in
  `skills/rule-data-postgresql/guardrails/` (six core + backlog `index-on-fk`)
  with `_data-postgresql-source.js`, `index.js` and frontmatter listing seven
  while keeping `inherits: [rule-data]`; boundary comments document
  `postgresql-index-foreign-key` (inline CREATE TABLE REFERENCES form) versus
  retained backlog `index-on-fk` (inline and table-level forms); inherited area
  rules not restated; corpus all seven 1.00/1.00; no promotion step. Catalog
  scan: PostgreSQL leaf 2 sections `postgresql-owner-named` (6. Connection
  Management, 11. Migration Scripts); `postgresql-no-stale-skill-id` clean
  catalog-wide (0 stale ids); all other skills 0 findings. Owner findings are
  Phase 3 trim targets.
- Phase 1 complete: fixture trees `clean/`, `unindexed-fk/`, `serial-ids/`,
  `jsonb-as-tables/`, `partition-key-first/`, `unnamed-owner/`,
  `stale-skill-id/`, `index-on-fk/` under
  `scripts/__tests__/fixtures/data-postgresql/` with one-line READMEs; seven
  `CORPUS` pairs in `scripts/__tests__/fixtures/data-postgresql-corpus.mjs` for
  the six core ids and backlog `index-on-fk`, spread into `_scores.fixture.mjs`;
  seven red suites fail `rule not found` (tests 7, fail 7) and `_accuracy`
  reports the seven ids invented/missed until Phase 2; inherited area rules get
  no duplicate fixtures.
- Phase 0 complete: adopts ADR 329/330 with pointers only; PostgreSQL 16+ is
  relational ACID and `inherits: [rule-data]` applies the four area rules
  directly with no copies (`connection-pool`, `transaction-safety`,
  `parameterized-queries`, `migration-safety`). Seven Tier B advisory rules
  with dual detection, no promotion: six core (`postgresql-index-foreign-key`,
  `postgresql-no-serial`, `postgresql-jsonb-not-relational`,
  `postgresql-partition-key-first`, `postgresql-owner-named`,
  `postgresql-no-stale-skill-id`) plus retained backlog `index-on-fk`
  implemented as an extra rule with fixtures, corpus pair, suite and
  frontmatter. Fixture paths corrected to
  `scripts/__tests__/fixtures/data-postgresql/` and corpus
  `data-postgresql-corpus.mjs`; suites under `packages/mcp/core`. Phase 3 keeps
  indexing strategy, JSONB discipline, partitioning and replication, targets
  ~350 body lines and points generic DDL/transactions at `rule-data-sql` and
  inherited ids.
- The unreachable-statement pattern is the same as everywhere in this series: a
  rule the author believed in, written in bold, with no mechanism behind it. Two
  lines of regex catch the FK one.
- This leaf, MySQL and SQLite repeat the same DDL skeleton. The dialect
  differences are the value; the skeleton belongs in `rule-data-sql`.
- No dangling references and no invented rule ids were found here. The data area
  needs rules, not repairs.
