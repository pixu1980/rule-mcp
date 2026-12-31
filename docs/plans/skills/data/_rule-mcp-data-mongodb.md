# rule-data-mongodb - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (eight MongoDB rules; leaf 0 findings). Index row `#67`.

Area: data, leaf. **735 lines**, one file, no auxiliary folders. Siblings:
`rule-data-sql`, `rule-data-postgresql`, `rule-data-mysql`, `rule-data-sqlite`,
`rule-data-duckdb`, `rule-data-indexed-db`, `rule-data-validation`, `rule-data`.

## Evidence base (measured 2026-10-21)

Title: "MongoDB 7+". Shape: table of contents, schema design patterns (embedding
vs referencing, a decision matrix, polymorphic schemas, time-series), CRUD
scripts, indexes, aggregation, transactions, replication, performance.

`inherits: [rule-data]`: the four area rules reach it, including
`transaction-safety` and `connection-pool`, which matter more here than the
relational leaves assume (MongoDB transactions are opt-in and pools are the
normal failure mode).

It is also the only NoSQL leaf, so the area rules written for SQL are applied to
a document store unchanged. That deserves one paragraph of thought in the ADR:
`parameterized-queries` protects against operator injection in a MongoDB filter
just as it does in SQL, and `migration-safety` means something different when the
schema lives in the application.

What it states and nothing checks:

| Statement                                                              | Enforced |
| ---------------------------------------------------------------------- | -------- |
| Embed what is read together; reference what grows without bound        | **no**   |
| Arrays that grow without a limit are a design error                    | **no**   |
| Every query pattern gets an index, in the order of the filter          | **no**   |
| Transactions cost; use them when a multi-document write must be atomic | **no**   |

## The six rules

| id                            | Rejects                                                                                      | Tier | Today         |
| ----------------------------- | -------------------------------------------------------------------------------------------- | ---- | ------------- |
| `mongodb-no-unbounded-array`  | An `$push` into a field with no cap, or a schema comment saying it grows forever             | B    | n/a           |
| `mongodb-index-matches-query` | A query whose filter is not a prefix of an existing index                                    | B    | n/a           |
| `mongodb-embed-vs-reference`  | An embedded document read independently at scale, or a reference read always together        | B    | n/a           |
| `mongodb-operator-injection`  | A filter built by string concatenation or from raw user objects                              | B    | n/a           |
| `mongodb-owner-named`         | A section delegating validation, pooling or generic migration rules without naming the owner | B    | partially red |
| `mongodb-no-stale-skill-id`   | A `rule-mcp-...` id with no skill directory                                                  | B    | clean         |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD), `rule-data-sql` (ORDER)

Feeds: `rule-data` (HARD)

Shared files: tests/fixtures/guardrail-corpus.mjs, tests/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the data family shape, plus the paragraph on how the four area
      rules translate to a document store.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/data-mongodb/`: `clean/`, `unbounded-array/`,
      `unindexed-query/`, `operator-injection/`, each with a one-line
      `README.md`.
- [x] Six `CORPUS` pairs bound to `rule-data-mongodb`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-data-mongodb/guardrails/`: six rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-data]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Trim

- [x] Keep the schema design patterns and the decision matrix: they are the
      reason to read this leaf.
- [x] Generic CRUD scripts and the aggregation tour become references.
- [x] Target ~350 lines.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-data-mongodb/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 131 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `mongo-projection`, `mongo-esr-index`.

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
node --import ./scripts/alias-hook.mjs --test skills/rule-data-mongodb/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
pnpm census && pnpm census:check
pnpm lint
```

## Open notes

- Phase 4 complete: MongoDB guardrail suite 16/16; corpus/routing/router-child
  11/11 (routing 80/101 and 98/101); MongoDB leaf 0 findings and catalog 0 for
  the eight rules; census current, lint exit 0 and `node --check` ok; no
  `typecheck` script exists.
- Phase 3 complete: schema design patterns and the embed-vs-reference matrix
  stay in the body; generic CRUD, aggregation tour, Mongoose/driver and
  operations material move to served references (`references/crud.md`,
  `references/aggregation.md`, `references/mongoose.md`,
  `references/operations.md`; references index count rises 19→20, resources
  205→206, README/CLAUDE synced). Body measured 337 lines (was 744): header/title/
  TOC 47, schema design 105, CRUD summary 22, indexing strategy 70, aggregation
  summary 22, replica 10, sharding 8, mongoose 9, performance 13, backup 8,
  security 10, see-also/references 12. Section 8 names `connection-pool` +
  rule-data-sql; section 10 names `rule-data-validation` +
  `parameterized-queries`; IndexedDB-era owner findings cleared (leaf 0
  findings, catalog 0).
- Phase 2 complete: eight Tier B rules in
  `skills/rule-data-mongodb/guardrails/` (six core + backlog `mongo-projection`,
  `mongo-esr-index`) with `_data-mongodb-source.js`, `index.js` and frontmatter
  listing eight while keeping `inherits: [rule-data]`; inherited area rules
  not restated; corpus all eight 1.00/1.00; no promotion step. Catalog scan:
  MongoDB leaf 2 sections `mongodb-owner-named` (8. Performance Optimization, 10. Security); `mongodb-no-stale-skill-id` clean catalog-wide (0 stale ids);
  all other skills 0 findings. Owner finding is Phase 3 trim target.
- Phase 1 complete: fixture trees `clean/`, `unbounded-array/`,
  `unindexed-query/`, `embed-vs-reference/`, `operator-injection/`,
  `unnamed-owner/`, `stale-skill-id/`, `missing-projection/`,
  `bad-esr-index/` under `scripts/__tests__/fixtures/data-mongodb/` with
  one-line READMEs; eight `CORPUS` pairs in
  `scripts/__tests__/fixtures/data-mongodb-corpus.mjs` for the six core ids and
  backlog `mongo-projection`/`mongo-esr-index`, spread into
  `_scores.fixture.mjs`; eight red suites fail `rule not found` (tests 8, fail 8) and `_accuracy` reports the eight ids invented/missed until Phase 2;
  inherited area rules get no duplicate fixtures.
- Phase 0 complete: ADR 333 adopts ADR 329/330 and amends the family reading
  for MongoDB — `connection-pool` applies to driver pools; `transaction-safety`
  to opt-in multi-document transactions; `migration-safety` to backward-
  compatible document-shape changes when schema lives in application code;
  `parameterized-queries` protects filters and `mongodb-operator-injection`
  supplements it for object-shaped syntax. Eight Tier B advisory rules, no
  promotion: six core plus backlog `mongo-projection` and `mongo-esr-index`
  implemented in this plan with fixtures, corpus pairs, suites and frontmatter.
  Kept body: schema design patterns and the embed-vs-reference matrix; generic
  CRUD and aggregation tour become served references in Phase 3 (target ~350
  body lines). Fixture paths corrected to
  `scripts/__tests__/fixtures/data-mongodb/` and corpus
  `data-mongodb-corpus.mjs`; suites under `packages/mcp/core`.
- `mongodb-operator-injection` is the same defense as `parameterized-queries`
  with a different syntax, and the area rule set does not cover it. That gap is
  worth naming in the ADR: the area's four rules are SQL-shaped.
- The schema decision matrix is the best artifact in the leaf. It is also the
  part a rule can only partially check, which is why the rules here are about
  consequences (unbounded arrays, index prefixes) rather than design choices.
