# rule-data - plan

Status: `done`
Notes: Phase 1 red fixtures/suites for the eleven new router rules; four existing area pairs stay in guardrail-corpus (15 total for rule-data). Index row `#70`.

Area: data, router, planned last in the area (`DEPENDENCIES.md`). Siblings: the
eight leaves. `rule-data-validation` keeps the plan it already has (`#62`), which
predates this series and is left alone.

## Why this router matters more than the others

Every other area planned so far keeps its rules in the leaves. This one keeps
four rules **in the router** and its seven database leaves declare
`inherits: [rule-data]`, so the rules reach them without a copy anywhere:

```
connection-pool, migration-safety, parameterized-queries, transaction-safety
```

Verified by running the engine: a string-concatenated query checked as
`rule-data-postgresql` fails `parameterized-queries`. That is the pattern the
`rule-method` plan proposed for its family, and the data area already ships
it. The router plan's job is to protect it, not to re-architect it.

## Evidence base (measured 2026-10-21)

`skills/rule-data/SKILL.md` is **85 lines**: frontmatter with a `guardrails:`
key, an eight-row table, a long data-architecture section (lake, warehouse,
lakehouse, medallion, lambda, kappa, mesh, fabric, vault), a seven-line Quick
Selection, and two See-also links.

| Fact                  | State                                                                      |
| --------------------- | -------------------------------------------------------------------------- |
| Children              | 8: sql, postgresql, mysql, mongodb, sqlite, duckdb, indexed-db, validation |
| Table rows            | 8: complete, no `ROUTER_GAPS` entry for this area                          |
| Quick Selection lines | 7: **`rule-data-validation` is unreachable there**                         |
| Dispatcher rows       | 5 of 8: **sqlite, duckdb and indexed-db are missing**                      |
| Own rules             | 4, inherited by 7 leaves                                                   |
| Tags                  | data, database, index, sql, nosql                                          |
| Tag overlap           | `sql` is claimed by 5 skills, `nosql` by 2 including this router           |
| Dangling references   | none                                                                       |
| Invented rule ids     | none                                                                       |

### The architecture section is the best content in the area

Nine patterns, grouped by the four questions they answer (where data lands, how
fresh it must be, who owns it, how much history must be provable), each with the
trade-off in one clause, and a closing line that picks one per situation. Nothing
in the catalog duplicates it and no rule can check it. It stays.

### What the router actually lacks

1. **A Quick Selection line for validation**, the one child a reader cannot
   reach from the short list.
2. **Dispatcher rows for three leaves.** They are the router's children and the
   central table does not list them, which this plan fixes because nobody else
   will.
3. **Tag hygiene**: `sql` and `nosql` belong to the leaves that teach them.

## The fifteen rules

| id                        | Rejects                                                | Tier | Today                                         |
| ------------------------- | ------------------------------------------------------ | ---- | --------------------------------------------- |
| `connection-pool`         | A new connection per request                           | B    | existing, keep                                |
| `migration-safety`        | A migration that locks a hot table or cannot roll back | B    | existing, keep                                |
| `parameterized-queries`   | A query built by string concatenation                  | B    | existing, keep                                |
| `transaction-safety`      | A multi-statement write with no transaction boundary   | B    | existing, keep                                |
| `no-select-star`          | A star projection in generic query-builder code        | B    | backlog, new                                  |
| `query-limit`             | An unbounded query returning the whole table           | B    | backlog, new                                  |
| `query-timeout`           | A query with no timeout bound                          | B    | backlog, new                                  |
| `db-least-privilege`      | An admin or owner role used by the runtime connection  | B    | backlog, new                                  |
| `migration-down`          | A migration with no down or rollback path              | B    | backlog, new                                  |
| `router-dead-link`        | A relative link resolving to no `SKILL.md`             | B    | clean                                         |
| `router-tool-name`        | A tool name the registry does not know                 | B    | clean                                         |
| `router-child-listed`     | A skill under the area with no row                     | B    | clean: the best-covered router in the catalog |
| `router-quick-selection`  | A row the Quick Selection cannot reach                 | B    | **red**: validation                           |
| `router-no-stale-name`    | A reference to a skill that no longer exists           | B    | clean                                         |
| `router-tag-single-owner` | A subject tag claimed by the router and a leaf         | B    | **red**: `sql`, `nosql`                       |

## Phases

## Dependency graph

The router closes after its leaves and after the shared router rules and the route-table generator are exported.

Depends on: `rule-data-duckdb` (HARD), `rule-data-indexed-db` (HARD), `rule-data-mongodb` (HARD), `rule-data-mysql` (HARD), `rule-data-postgresql` (HARD), `rule-data-sql` (HARD), `rule-data-sqlite` (HARD), `rule-data-validation` (HARD), `rule-process#2` (CONTRACT), `rule-process#3` (CONTRACT)

Feeds:,

Shared files: skills/rule/SKILL.md, scripts/data/router-gaps.data.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR 329 (amended by ADR 331/333/334) carries the data family shape and
      inheritance pattern; no duplicate family ADR.
- [x] ADR 330 carries the Tier B dual-detection design; ADR 348 records the
      router-specific decisions: fifteen Tier B advisory rules (four existing
      area safety rules, six shared router rules, five retained backlog rules),
      the `no-select-star`/`sql-no-select-star` and
      `migration-down`/`migration-safety` boundaries, the Quick Selection gap
      for `rule-data-validation`, and the `sql`/`nosql` tag overlap.

### Phase 1 - Fixtures first (red)

- [x] `scripts/__tests__/fixtures/data-router/`: `clean/`, `selection-without-row/`,
      `tag-overlap/`, `uninherited-leaf/`, each with a one-line `README.md`.
- [x] Fifteen `CORPUS` pairs in `scripts/__tests__/fixtures/data-router-corpus.mjs`
      bound to `rule-data`, four of them for the rules it already owns.
- [x] Suites under `skills/rule-data/guardrails/__tests__/` written and
      watched to fail with "rule not found".

### Phase 2 - The rules

- [x] Register the six shared router rules and five backlog rules beside the
      four existing files.
- [x] `guardrails:` frontmatter lists all fifteen, equal to the exports.
- [x] Green the Phase 1 suites.

### Phase 3 - Finish the area

- [x] Quick Selection gains `rule-data-validation`.
- [x] Dispatcher rows for sqlite, duckdb and indexed-db.
- [x] Tags reduced to `data`, `database`, `index`.
- [x] Table regenerated by the census generator once it exists.

### Phase 4 - Verification

- [x] `packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs`, `_corpus.test.mjs`, `_routing-corpus.test.mjs` suites.
- [x] One routing prompt per leaf: eight requests that name no skill reach the
      eight leaves.
- [x] An inheritance check: every database leaf declares `inherits: [rule-data]`,
      and a new leaf without it fails.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, no typecheck script (use
      `node --check`).

## Retained area guardrail backlog

ADR 131 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `no-select-star`, `query-limit`, `query-timeout`, `db-least-privilege`, `migration-down`.

All five are implemented as extra Tier B advisory rules in Phase 2 alongside
the shared router rules (ADR 348 names their boundaries); none is promoted.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Finish the area      | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test skills/rule-data/guardrails/__tests__/
pnpm census && pnpm census:check
pnpm lint
node --check on touched JS (no typecheck script)
```

## Open notes

- Phase 4 complete: `_router-child-coverage`/`_corpus`/`_routing-corpus`
  green; added `scripts/__tests__/fixtures/data-routing-corpus.mjs` with one
  prompt per database leaf (sql, postgresql, mysql, mongodb, sqlite, duckdb,
  indexed-db, validation) wired into `_routing-corpus.test.mjs` — routing now
  exact 99/121 (82%) and top-or-alternative 118/121 (98%), floors hold; added
  `skills/rule-data/guardrails/__tests__/_leaf-inheritance.test.mjs`
  asserting the seven database leaves declare `inherits: [rule-data]`
  (`rule-data-validation` is the business-validation leaf, not a database
  leaf); census current, lint exit 0, no `typecheck` script (`node --check`
  ok).
- Phase 3 complete: `rule-data` Quick Selection gained the
  `rule-data-validation` line (clears `router-quick-selection`); dispatcher
  rows for sqlite, duckdb and indexed-db were already at
  `skills/rule/SKILL.md` lines 63-65 (verified, no edit); tags reduced to
  `data`, `database`, `index` (clears `router-tag-single-owner` on `sql` and
  `nosql`); `pnpm census` already current; leaf and catalog scan now 0
  findings for the eleven rules.
- Phase 2 complete: eleven new Tier B rules in
  `skills/rule-data/guardrails/` (`router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`, `no-select-star`, `query-limit`, `query-timeout`,
  `db-least-privilege`, `migration-down`) beside the four existing area rules;
  five shared wrappers reuse `GUARDRAIL_HELPERS.router` (shared helper
  `unreachableRows` extended to also read `## Available Skills` tables),
  tag rule and backlog rules are data-local; boundary comments name
  `no-select-star` vs `sql-no-select-star` and `migration-down` vs
  `migration-safety`; frontmatter lists all fifteen ids equal to exports, no
  `inherits` frontmatter here (leaves inherit `rule-data`); corpus all fifteen
  1.00/1.00; all Tier B advisory, no promotion step. Catalog scan: live
  `rule-data` leaf flags exactly the two expected reds —
  `router-quick-selection` 1 finding (`rule-data-validation` unreachable from
  Quick Selection) and `router-tag-single-owner` 2 findings (`sql`, `nosql`);
  other skills 0 findings. Phase 3 pays both down.
- Phase 1 complete: seventeen fixture trees under
  `scripts/__tests__/fixtures/data-router/` (`clean`, `uninherited-leaf`, plus
  one tree per rule for all fifteen); `data-router-corpus.mjs` has eleven
  bad/good pairs for the new rules (the four existing area rules keep their
  pairs in `guardrail-corpus.mjs`, no duplicates — fifteen total for
  `rule-data`), spread into `_scores.fixture.mjs`; eleven red suites under
  `skills/rule-data/guardrails/__tests__/` failing "rule not found".
- Phase 0 complete: family shape and inheritance carried by ADR 329 (amended
  by ADR 331/333/334), Tier B design by ADR 330, no duplicate family ADR;
  ADR 348 records the router-specific design — fifteen Tier B advisory rules
  (four existing area rules, six shared router rules, five retained backlog
  rules), boundary comments for `no-select-star` vs `sql-no-select-star` and
  `migration-down` vs `migration-safety`, the Quick Selection gap for
  `rule-data-validation`, and the `sql`/`nosql` tag overlap. Counts corrected
  to fifteen in heading, table (five backlog rows added), Phase 1 corpus box,
  Phase 2 boxes and notes; gate paths corrected to
  `scripts/__tests__/fixtures/data-router/`, `data-router-corpus.mjs`,
  `packages/mcp/core/skills/__tests__/` and
  `scripts/__tests__/fixtures/census.json`; no `typecheck` script
  (`node --check`).
- The `uninherited-leaf` fixture is the rule this area needs most: six areas were
  planned before this one, and not one of them used inheritance. A leaf that
  forgets `inherits` silently loses the safety rules, which is worse than owning
  none, because the catalog believes it is protected.
- Fifteen rules on a router looks like a lot until four of them are the reason
  the area works and five are the retained area backlog. The catalog's rule count is not the metric; the number of
  statements with nothing behind them is.
- The data area is the one area in this series where the plan is mostly
  protection and doors rather than repair: no dangling references, no invented
  ids, complete table. It is the model the others should copy.
