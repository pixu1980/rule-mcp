# 330: Data SQL guardrails are Tier B advisory with dual detection

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: data, sql, guardrails, corpus, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-data-sql` inherits the four area rules from `rule-data`, so it must not
re-state them. Its own six dialect-neutral rules are needed for the SQL and
catalog contract: no `SELECT *` in application code, reversible and lock-aware
migrations, an index behind every foreign key, a dependency version stated once,
owners named for dialect/safety delegation, and no stale skill ids. The leaf
has no guardrails folder today and two red findings are expected before trim:
the duplicated SQLite/DuckDB versions and the partially red owner section.

## Decision

`rule-data-sql` owns six Tier B advisory guardrails with dual detection
(section/table parsing plus injected `fileList`/`ruleIds`):

| id                          | Rejects                                                               | Reads                       |
| --------------------------- | --------------------------------------------------------------------- | --------------------------- |
| `sql-no-select-star`        | `SELECT *` in application query code, unlike an ad-hoc query          | `code`                      |
| `sql-migration-reversible`  | A migration with no down path or no locking consideration             | `code`                      |
| `sql-index-foreign-key`     | A foreign key with no index behind it                                 | `code`                      |
| `sql-version-single-source` | The same dependency version stated in the leaf title and router table | `code` + `context.fileList` |
| `sql-owner-named`           | A section delegating dialect specifics or safety rules without owner  | `code`                      |
| `sql-no-stale-skill-id`     | A `rule-mcp-...` id with no skill directory                           | `code` + `context.fileList` |

All six are deterministic and per-file; none needs a live database. They stay
Tier B advisory with no promotion step. `sql-no-select-star`,
`sql-migration-reversible` and `sql-index-foreign-key` read SQL text;
`sql-version-single-source` compares leaf title/version text with the
`rule-data` router table using the injected file list; `sql-owner-named` reads
Markdown delegating sections; `sql-no-stale-skill-id` checks skill ids against
existing directories catalog-wide. Inherited area rules are not duplicated.
Fixtures live under `scripts/__tests__/fixtures/data-sql/`; corpus pairs live in
`data-sql-corpus.mjs` spread into the scores fixture, not the ratcheted
`guardrail-corpus.mjs` (the plan's `tests/fixtures/...` paths are stale).

## Consequences

The dialect-neutral leaf gains six deterministic checks around its existing
inherited safety net; the version claim has one source and the owner section
names its owners. Corpus floors rise by six while the area rules stay owned by
`rule-data`.

## What would end this

The owner moves a rule into `rule-data` area ownership or removes the SQL
dialect-neutral leaf.

## Alternatives Considered

1. Duplicate the four area rules in the leaf (rejected: `inherits: [rule-data]`
   already delivers them).
2. Make structural SQL rules Tier A blocking (rejected: plan fixes Tier B
   advisory with no promotion).
3. Check SQL by connecting to a database (rejected: offline deterministic rules
   only).
