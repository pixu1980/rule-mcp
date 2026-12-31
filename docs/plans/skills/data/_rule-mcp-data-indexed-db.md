# rule-data-indexed-db - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (six IndexedDB rules; leaf 0 findings). Index row `#68`.

Area: data, leaf. **323 lines**, one file, no auxiliary folders. Siblings:
`rule-data-sql`, `rule-data-postgresql`, `rule-data-mysql`, `rule-data-mongodb`,
`rule-data-sqlite`, `rule-data-duckdb`, `rule-data-validation`, `rule-data`.

## Evidence base (measured 2026-10-21)

Title: "IndexedDB / File System". Shape: database setup and schema, object
stores and indexes, CRUD, transactions, versioning, quota, worker usage,
File System Access API.

`inherits: [rule-data]` is declared. Two measured defects, both structural:

1. **No door:** zero rows in the `rule-mcp` dispatcher.
2. **The title claims two technologies.** "IndexedDB / File System" - the File
   System Access API is a different API with a different permission model, and
   the body documents both. One skill, two subjects, and the routing name only
   says one of them.

What it states and nothing checks:

| Statement                                                                     | Enforced |
| ----------------------------------------------------------------------------- | -------- |
| Schema changes go through `onupgradeneeded`, never an ad-hoc `deleteDatabase` | **no**   |
| Compound indexes exist for the queries you actually run                       | **no**   |
| A transaction is scoped and short: no `await` on a network call inside it     | **no**   |
| Quota is finite: handle `QuotaExceededError`                                  | **no**   |

The third is the classic IndexedDB bug: an awaited non-IDB promise inside a
transaction lets the transaction auto-commit, and the next request throws.

## The six rules

| id                            | Rejects                                                                          | Tier | Today         |
| ----------------------------- | -------------------------------------------------------------------------------- | ---- | ------------- |
| `idb-versioned-schema`        | A store or index created outside `onupgradeneeded`                               | B    | n/a           |
| `idb-no-await-in-transaction` | An awaited non-IDB call inside an open transaction                               | B    | n/a           |
| `idb-quota-handled`           | A write path with no `QuotaExceededError` branch                                 | B    | n/a           |
| `idb-compound-index`          | A multi-key query with no compound index behind it                               | B    | n/a           |
| `idb-owner-named`             | A section delegating persistence policy or worker usage without naming the owner | B    | partially red |
| `idb-no-stale-skill-id`       | A `rule-mcp-...` id with no skill directory                                      | B    | clean         |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD), `rule-data-sql` (ORDER)

Feeds: `rule-data` (HARD)

Shared files: tests/fixtures/guardrail-corpus.mjs, tests/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the data family shape, including whether the File System
      Access material stays in this leaf or becomes its own skill. The plan
      keeps it here and says why: one leaf, two APIs, one client-side storage
      question.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/data-indexed-db/`: `clean/`, `adhoc-store/`,
      `await-in-transaction/`, `no-quota-branch/`, each with a one-line
      `README.md`.
- [x] Six `CORPUS` pairs bound to `rule-data-indexed-db`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-data-indexed-db/guardrails/`: six rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-data]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Doors and title

- [x] `rule-mcp` dispatcher row.
- [x] The title says what the skill covers; the router row agrees with it.
- [x] The worker section points at `rule-frontend-workers` instead of restating
      it.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-data-indexed-db/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Doors and title      | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-data-indexed-db/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
pnpm census && pnpm census:check
pnpm lint
```

## Open notes

- Phase 4 complete: IndexedDB guardrail suite 12/12; corpus/routing/router-child
  11/11 (routing 80/101 and 98/101); IndexedDB leaf 0 findings and catalog 0
  for the six rules; census current, lint exit 0 and `node --check` ok; no
  `typecheck` script exists.
- Phase 3 complete: dispatcher row in `skills/rule/SKILL.md`; title and
  frontmatter description name IndexedDB + File System Access, `rule-data`
  router row agrees; Offline Sync Patterns names persisted policy owner plus
  inherited `transaction-safety` and adds a Worker Usage pointer to
  [rule-frontend-workers](../rule-frontend-workers/SKILL.md); IndexedDB leaf
  scan 0 findings (`idb-owner-named` cleared); catalog 0 for the six rules and
  stale ids clean catalog-wide.
- Phase 2 complete: six Tier B rules in
  `skills/rule-data-indexed-db/guardrails/` (`idb-versioned-schema`,
  `idb-no-await-in-transaction`, `idb-quota-handled`, `idb-compound-index`,
  `idb-owner-named`, `idb-no-stale-skill-id`) with `_data-indexed-db-source.js`,
  `index.js` and frontmatter listing six while keeping
  `inherits: [rule-data]`; no inherited area rule restated; corpus all six
  1.00/1.00; no promotion step. Catalog scan: IndexedDB leaf 1 section
  `idb-owner-named` (9. Offline Sync Patterns); `idb-no-stale-skill-id` clean
  catalog-wide (0 stale ids); all other skills 0 findings. Owner finding is
  Phase 3 trim target.
- Phase 1 complete: fixture trees `clean/`, `adhoc-store/`,
  `await-in-transaction/`, `no-quota-branch/`, `no-compound-index/`,
  `unnamed-owner/`, `stale-skill-id/` under
  `scripts/__tests__/fixtures/data-indexed-db/` with one-line READMEs; six
  `CORPUS` pairs in `scripts/__tests__/fixtures/data-indexed-db-corpus.mjs`
  for `idb-versioned-schema`, `idb-no-await-in-transaction`,
  `idb-quota-handled`, `idb-compound-index`, `idb-owner-named`,
  `idb-no-stale-skill-id` spread into `_scores.fixture.mjs`; six red suites
  fail `rule not found` (tests 6, fail 6) and `_accuracy` reports the six ids
  invented/missed until Phase 2; inherited area rules get no duplicate
  fixtures.
- Phase 0 complete: ADR 332 adopts ADR 329/330 and records the IndexedDB side
  of the ADR 331 WASM boundary — IndexedDB is client persistence; File System
  Access/OPFS is client file access/storage; DuckDB-WASM is analysis over files
  and stays with `rule-data-duckdb`. File System Access stays in this leaf (one
  client-storage question and permission model); Phase 3 makes the title and
  `rule-data` router row name both technologies. Six Tier B advisory rules, no
  promotion: `idb-versioned-schema`, `idb-no-await-in-transaction`,
  `idb-quota-handled`, `idb-compound-index`, `idb-owner-named`,
  `idb-no-stale-skill-id`; worker section points at `rule-frontend-workers` in
  Phase 3. Fixture paths corrected to
  `scripts/__tests__/fixtures/data-indexed-db/` and corpus
  `data-indexed-db-corpus.mjs`; suite paths under `packages/mcp/core`.
- `idb-no-await-in-transaction` is the most valuable rule in the data area
  written against a non-SQL case: it is a one-pattern check for a bug that
  produces a confusing `TransactionInactiveError` hours into a feature.
- The File System Access API title is a scope question for the ADR, not a
  defect: the material is coherent (client storage), the name is not.
