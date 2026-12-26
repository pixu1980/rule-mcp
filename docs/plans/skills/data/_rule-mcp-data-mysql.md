# rule-data-mysql - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (five MySQL rules; leaf 0 findings). Index row `#66`.

Area: data, leaf. **633 lines**, one file, no auxiliary folders. Siblings:
`rule-data-sql`, `rule-data-postgresql`, `rule-data-mongodb`, `rule-data-sqlite`,
`rule-data-duckdb`, `rule-data-indexed-db`, `rule-data-validation`, `rule-data`.

## Evidence base (measured 2026-10-21)

Title: "MySQL 8+ / MariaDB 11+". Shape: table of contents, DDL with InnoDB,
InnoDB tuning from a `my.cnf` for a 16 GB server, indexing, transactions,
migrations, replication, performance.

`inherits: [rule-data]` is declared, so the four area rules reach the leaf. It
adds MySQL-specific rules.

What it states and nothing checks:

| Statement                                                     | Enforced |
| ------------------------------------------------------------- | -------- |
| InnoDB only; MyISAM is not an option                          | **no**   |
| `utf8mb4` everywhere, never `utf8`/`utf8mb3`                  | **no**   |
| Every FK gets an index (named section)                        | **no**   |
| `my.cnf` values are a starting point, not a copy-paste answer | **no**   |

The first two are one-line regexes and are the two most common MySQL mistakes in
generated schemas.

## The five rules

| id                        | Rejects                                                                          | Tier | Today         |
| ------------------------- | -------------------------------------------------------------------------------- | ---- | ------------- |
| `mysql-innodb-only`       | `ENGINE=MyISAM` or a storage engine other than InnoDB                            | B    | n/a           |
| `mysql-utf8mb4`           | `utf8`, `utf8mb3` or a charset-less `CREATE TABLE`                               | B    | n/a           |
| `mysql-index-foreign-key` | A `FOREIGN KEY` with no index in the same migration                              | B    | n/a           |
| `mysql-owner-named`       | A section delegating generic SQL, pooling or migrations without naming the owner | B    | partially red |
| `mysql-no-stale-skill-id` | A `rule-mcp-...` id with no skill directory                                      | B    | clean         |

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

- [x] `tests/fixtures/data-mysql/`: `clean/`, `myisam/`, `utf8-column/`,
      `unindexed-fk/`, each with a one-line `README.md`.
- [x] Five `CORPUS` pairs bound to `rule-data-mysql`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-data-mysql/guardrails/`: five rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-data]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Trim

- [x] Generic DDL and transaction prose becomes a pointer to `rule-data-sql`.
- [x] The `my.cnf` block stays, with one sentence saying which values depend on
      the server it runs on and which are policy.
- [x] Target ~300 lines.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-data-mysql/guardrails/`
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
node --import ./scripts/alias-hook.mjs --test skills/rule-data-mysql/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
pnpm census && pnpm census:check
pnpm lint
```

## Open notes

- Phase 4 complete: MySQL guardrail suite 10/10; corpus/routing/router-child
  11/11 (routing 80/101 and 98/101); MySQL leaf 0 findings and catalog 0 for
  the five rules; census current, lint exit 0 and `node --check` ok; no
  `typecheck` script exists.
- Phase 3 complete: body measured 286 lines (was 639): header/title/TOC 44,
  DDL 61, InnoDB tuning 52, indexing 23, query optimization 18, replication
  24, backup 16, monitoring 8, maintenance 8, migration 12, security 14, see
  also 6; target ~300. Generic DDL/transaction/optimization prose now points
  at [rule-data-sql](../rule-data-sql/SKILL.md); the my.cnf block stays with
  one sentence separating workload-dependent values (`innodb_buffer_pool_size`,
  `innodb_buffer_pool_instances`, `max_connections`, temp-table sizes) from
  policy (`innodb_flush_log_at_trx_commit=1`, `innodb_file_per_table`,
  `binlog_format=ROW`, slow-query logging, `utf8mb4`). MariaDB decision:
  dropped from title, frontmatter description/tag and the `rule-data` router
  row because no rule covers its version differences; leaf is MySQL 8+.
  Sections 4 (Query Optimization) and 9 (Migration Scripts) name
  rule-data-sql/inherited `parameterized-queries`, `connection-pool` and
  `migration-safety`; leaf 0 findings, catalog 0.
- Phase 2 complete: five Tier B rules in `skills/rule-data-mysql/guardrails/`
  (`mysql-innodb-only`, `mysql-utf8mb4`, `mysql-index-foreign-key`,
  `mysql-owner-named`, `mysql-no-stale-skill-id`) with `_data-mysql-source.js`,
  `index.js` and frontmatter listing five while keeping
  `inherits: [rule-data]`; inherited area rules not restated; corpus all five
  1.00/1.00; no promotion step. Catalog scan: MySQL leaf 2 sections
  `mysql-owner-named` (4. Query Optimization, 9. Migration Scripts);
  `mysql-no-stale-skill-id` clean catalog-wide (0 stale ids); all other skills
  0 findings. Owner findings are Phase 3 trim targets.
- Phase 1 complete: fixture trees `clean/`, `myisam/`, `utf8-column/`,
  `unindexed-fk/`, `unnamed-owner/`, `stale-skill-id/` under
  `scripts/__tests__/fixtures/data-mysql/` with one-line READMEs; five `CORPUS`
  pairs in `scripts/__tests__/fixtures/data-mysql-corpus.mjs` for
  `mysql-innodb-only`, `mysql-utf8mb4`, `mysql-index-foreign-key`,
  `mysql-owner-named`, `mysql-no-stale-skill-id` spread into
  `_scores.fixture.mjs`; five red suites fail `rule not found` (tests 5, fail 5) and `_accuracy` reports the five ids invented/missed until Phase 2;
  inherited area rules get no duplicate fixtures.
- Phase 0 complete: adopts ADR 329 and ADR 330 with pointers only; no MySQL
  amendment is needed because InnoDB is a relational ACID engine and the four
  area rules apply directly (`inherits: [rule-data]` stays, no area copy):
  `connection-pool` for driver pool sizing, `transaction-safety` for InnoDB
  transactions, `parameterized-queries` for prepared statements,
  `migration-safety` for online DDL and reversible migrations. Five Tier B
  advisory rules with dual detection, no promotion: `mysql-innodb-only`,
  `mysql-utf8mb4`, `mysql-index-foreign-key`, `mysql-owner-named`,
  `mysql-no-stale-skill-id`. Fixture paths corrected to
  `scripts/__tests__/fixtures/data-mysql/` and corpus
  `data-mysql-corpus.mjs`; suites under `packages/mcp/core`. Phase 3 records
  whether the title keeps MariaDB or one rule names the differences, and keeps
  the my.cnf block with workload-dependent vs policy sentence.
- `mysql-utf8mb4` is the cheapest high-value rule in the area: one pattern, one
  consequence (index length limits and silent data loss), no false positives.
- MariaDB is in the title and never in the rules. If the leaf claims both, one
  rule should say which differences matter; otherwise the title should drop
  MariaDB.
