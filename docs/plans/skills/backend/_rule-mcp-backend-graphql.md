# rule-backend-graphql - plan

Status: `done`
Notes: Phase 4 verification green; node closed 13/13 (nine GraphQL rules; leaf 0 findings, catalog 0). Index row `#76`.

Area: backend, leaf. **113 lines**, one file, no `guardrails/`. It inherits the
router's six rules through `inherits: [rule-backend]`.

## Evidence base (measured 2026-10-21)

The most disciplined leaf in the area: five numbered principles, each with the
reason attached, then a checklist.

1. Design the schema before resolvers.
2. Keep resolvers thin and authorize at the boundary.
3. Prevent N+1 queries and unbounded work.
4. Cache intentionally.
5. Verify the contract and operational behavior.
6. Checklist, then See also.

Nothing is duplicated from a sibling and there are no invented rule ids. What it
lacks is enforcement: five principles, zero checks, and the router's six rules do
not cover any of them - they are HTTP-shaped (CORS, helmet, rate limiting, input
validation).

## The four rules

| id                               | Rejects                                                                   | Tier | Today         |
| -------------------------------- | ------------------------------------------------------------------------- | ---- | ------------- |
| `graphql-no-n-plus-one`          | A resolver that queries per parent item with no batching                  | B    | n/a           |
| `graphql-authz-at-boundary`      | Authorization inside field logic rather than at the entry point           | B    | n/a           |
| `graphql-query-complexity-limit` | A schema served with no depth or complexity cap                           | B    | n/a           |
| `graphql-owner-named`            | A section delegating auth, validation or pooling without naming the owner | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-backend` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the backend family shape; this leaf owns the query contract,
      the router keeps the shared HTTP hardening.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/backend-graphql/`: `clean/`, `n-plus-one/`,
      `authz-in-field/`, `no-complexity-cap/`, each with a one-line `README.md`.
- [x] Nine `CORPUS` pairs bound to `rule-backend-graphql` (four core + five backlog ids).
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-backend-graphql/guardrails/`: four rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-backend]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Shape

- [x] The checklist gains the rule ids, so a reader can run what it names.
- [x] No trim: 113 lines is the target size for a leaf.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-backend-graphql/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 129 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `gql-depth-limit`, `gql-introspection-prod`, `gql-batching-limit`, `gql-pagination`, `gql-authz-edges-nodes`.

The fixtures-first, implementation, and verification phases above include these
rules. They remain planned until those phase checkboxes close.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Shape                | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Open notes

- Phase 4 complete: GraphQL guardrail suite 18/18; corpus/routing/router-child
  11/11 (routing 80/101 and 98/101); GraphQL leaf 0 findings and catalog 0 for
  the nine rules; census current, lint exit 0 and `node --check` ok; no
  `typecheck` script exists.
- Phase 3 complete: Checklist carries all nine guardrail ids
  (`graphql-authz-at-boundary`, `gql-authz-edges-nodes`,
  `graphql-no-n-plus-one`, `gql-batching-limit`, `gql-pagination`,
  `gql-depth-limit`, `graphql-query-complexity-limit`,
  `gql-introspection-prod`, `graphql-owner-named`); section 2 names
  `rule-backend-security` and the boundary/edges-nodes rule ids
  (`graphql-owner-named` cleared); GraphQL leaf 0 findings and catalog 0. Leaf
  measured 122 lines (body 112 vs 113 target; total grew from 119 due to the
  frontmatter/two checklist-line ids; no trim performed).
- Phase 2 complete: nine Tier B rules in
  `skills/rule-backend-graphql/guardrails/` (four core + five retained backlog
  ids) with `_backend-graphql-source.js`, `index.js` and frontmatter listing
  nine while keeping `inherits: [rule-backend]`; boundary comments distinguish
  `gql-depth-limit` from `graphql-query-complexity-limit`,
  `gql-batching-limit` from `graphql-no-n-plus-one`, and
  `gql-authz-edges-nodes` from `graphql-authz-at-boundary`; inherited area
  rules not restated; corpus all nine 1.00/1.00; no promotion step. Catalog
  scan: GraphQL leaf 1 section `graphql-owner-named` (`2. Keep resolvers thin
and authorize at the boundary`); all other skills 0 findings. Owner finding
  is a Phase 3 target.
- Phase 1 complete: fixture trees `clean/`, `n-plus-one/`,
  `authz-in-field/`, `no-complexity-cap/`, `unnamed-owner/`,
  `missing-depth-limit/`, `introspection-enabled/`, `unbounded-batch/`,
  `unpaginated-list/`, `missing-edge-authz/` under
  `scripts/__tests__/fixtures/backend-graphql/` with one-line READMEs; nine
  `CORPUS` pairs in `scripts/__tests__/fixtures/backend-graphql-corpus.mjs`
  for four core ids and five backlog ids, spread into `_scores.fixture.mjs`;
  nine red suites fail `rule not found` (tests 9, fail 9) and `_accuracy`
  reports the nine ids invented/missed until Phase 2; inherited area rules get
  no duplicate fixtures.
- Phase 0 complete: ADR 337 adopts ADR 335/336 and records the GraphQL
  amendment — `rule-backend` keeps umbrella + shared HTTP hardening; GraphQL
  leaf owns the query contract (schema-first SDL, thin resolvers, DataLoader
  N+1, complexity/depth, pagination, introspection policy, caching, error
  contracts); boundary authorization at the operation/resolver is the contract
  owned here while per-route implementation stays with `rule-backend-security`.
  Nine Tier B advisory rules, no promotion: four core (`graphql-no-n-plus-one`,
  `graphql-authz-at-boundary`, `graphql-query-complexity-limit`,
  `graphql-owner-named`) plus retained backlog `gql-depth-limit`,
  `gql-introspection-prod`, `gql-batching-limit`, `gql-pagination`,
  `gql-authz-edges-nodes` with fixtures, corpus pairs, suites and frontmatter;
  boundary comments planned for depth vs complexity, batching vs N+1, and
  authz-edges-nodes vs authz-at-boundary. Fixture paths corrected to
  `scripts/__tests__/fixtures/backend-graphql/` and corpus
  `backend-graphql-corpus.mjs`; suites under `packages/mcp/core`. Phase 3 adds
  the rule ids to the checklist and keeps the leaf small (re-measured 109 lines
  vs plan 113; no trim).
- The principles here are the strongest in the area and the least enforced,
  because the inherited six are HTTP-shaped and GraphQL failures are not.
  `graphql-no-n-plus-one` is what pays for the plan.
- Authorization appears twice in the catalog after this: at the boundary here and
  per route in `rule-backend-security`. The ADR should say the boundary is the
  contract and the route is the implementation.
