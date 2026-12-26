# rule-backend-workers - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (six worker rules; leaf 0 findings, catalog 0). Index row `#71`.

Area: backend, leaf and the server-side counterpart of `rule-frontend-workers`.
**424 lines**, one file, no `guardrails/`. It inherits the router's six rules
through `inherits: [rule-backend]`.

## Evidence base (measured 2026-10-21)

Shape: the core model (one JS thread, an event loop, libuv), the event loop's six
phases, microtasks are not a phase, the libuv thread pool and what does and does
not use it, then `worker_threads`, piscina, and cluster.

This is the deepest explanatory material in the catalog: it teaches the runtime
model instead of listing APIs, and the frontend leaf defers to it as "the
server-side counterpart" while this leaf defers back. The pair is coherent.

### It has no door

`rule-backend-workers` appears **zero times** in the `rule-mcp` dispatcher. The area
router lists it, the central table does not. It is the only backend leaf in that
position.

### What it states and nothing checks

| Statement                                                            | Enforced |
| -------------------------------------------------------------------- | -------- |
| CPU work in a request handler blocks every other request             | **no**   |
| The libuv pool defaults to four threads: crypto, DNS and fs share it | **no**   |
| A worker thread pays off above a threshold, not below it             | **no**   |
| Transferred buffers are detached; do not read them after transfer    | **no**   |

The first is the rule that matters: the leaf spends 400 lines explaining why, and
a three-line check catches the pattern.

## The five rules

| id                                 | Rejects                                                                        | Tier | Today         |
| ---------------------------------- | ------------------------------------------------------------------------------ | ---- | ------------- |
| `node-workers-no-cpu-in-handler`   | Synchronous CPU work (hashing, compression, parsing) inside a request handler  | B    | n/a           |
| `node-workers-pool-sized`          | A `Worker` constructed per request, or a pool with no size limit               | B    | n/a           |
| `node-workers-transfer-detached`   | A buffer read after it was transferred                                         | B    | n/a           |
| `node-workers-piscina-for-pooling` | A hand-rolled pool where the configured library is available                   | B    | n/a           |
| `node-workers-owner-named`         | A section delegating browser workers or observability without naming the owner | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-backend` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the backend family shape; this leaf owns the runtime model and
      the worker contract, `rule-frontend-workers` owns the browser side.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/backend-workers/`: `clean/`, `cpu-in-handler/`,
      `worker-per-request/`, `read-after-transfer/`, each with a one-line
      `README.md`.
- [x] Six `CORPUS` pairs bound to `rule-backend-workers` (five core + backlog `worker-pool-per-request`).
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-backend-workers/guardrails/`: five rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-backend]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Door and shape

- [x] `rule-mcp` dispatcher row.
- [x] Both worker leaves cross-link each other as counterparts (the frontend one
      already does; the reverse link exists too, and the plan keeps it).
- [x] No trim: the explanatory depth is the value here, and 424 lines is the
      price of teaching an event loop.

## Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-backend-workers/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 129 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `worker-pool-per-request`.

The fixtures-first, implementation, and verification phases above include these
rules. They remain planned until those phase checkboxes close.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Door and shape       | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Open notes

- Phase 4 complete: Backend workers guardrail suite 12/12; corpus/routing/
  router-child 11/11 (routing 80/101 and 98/101); Backend workers leaf 0
  findings and catalog 0 for the six rules; census current, lint exit 0 and
  `node --check` ok; no `typecheck` script exists.
- Phase 3 complete: `rule-mcp` dispatcher row added; counterpart cross-links
  verified both ways (`rule-backend-workers` ↔ `rule-frontend-workers`); Main
  Thread section names `rule-devops-observability` and `rule-frontend-workers`
  plus `node-workers-no-cpu-in-handler` (`node-workers-owner-named` cleared);
  no trim performed (424-line explanatory body kept; leaf 434 lines including
  the 7-line guardrails frontmatter and owner pointer); leaf 0 findings,
  catalog 0.
- Phase 2 complete: six Tier B rules in
  `skills/rule-backend-workers/guardrails/` (five core + retained backlog
  `worker-pool-per-request`) with `_backend-workers-source.js`, `index.js` and
  frontmatter listing six while keeping `inherits: [rule-backend]`; boundary
  comments separate `node-workers-pool-sized` (configured Piscina maxThreads)
  from `worker-pool-per-request` (per-request worker construction); inherited
  area rules and browser-worker rules (ADR 343) not restated; corpus all six
  1.00/1.00; no promotion step. Catalog scan: Backend workers leaf 1 section
  `node-workers-owner-named` (`Main Thread`); all other skills 0 findings.
  Owner finding is a Phase 3 target.
- Phase 1 complete: fixture trees `clean/`, `cpu-in-handler/`,
  `worker-per-request/`, `read-after-transfer/`, `handrolled-pool/`,
  `unnamed-owner/`, `worker-pool-per-request/` under
  `scripts/__tests__/fixtures/backend-workers/` with one-line READMEs; six
  `CORPUS` pairs in `scripts/__tests__/fixtures/backend-workers-corpus.mjs`
  for five core ids and backlog `worker-pool-per-request`, spread into
  `_scores.fixture.mjs`; six red suites fail `rule not found` (tests 6, fail 6)
  and `_accuracy` reports the six ids invented/missed until Phase 2; inherited
  area rules get no duplicate fixtures.
- Phase 0 complete: ADR 343 adopts ADR 335/336 and records the two-leaf worker
  boundary — `rule-backend-workers` owns the Node runtime model and worker
  contract (event loop, libuv, `worker_threads`, piscina, cluster, decision
  framework; 424-line body kept, no trim); `rule-frontend-workers` owns browser
  main-thread budgets and Web Workers; they cross-link as counterparts and do
  not duplicate; `inherits: [rule-backend]` stays with no copies; Phase 3 adds
  the missing `rule-mcp` dispatcher row. Six Tier B advisory rules, no
  promotion: five core (`node-workers-no-cpu-in-handler`,
  `node-workers-pool-sized`, `node-workers-transfer-detached`,
  `node-workers-piscina-for-pooling`, `node-workers-owner-named`) plus
  retained backlog `worker-pool-per-request` with fixtures, corpus pair, suite
  and frontmatter; boundary comment planned between
  `node-workers-pool-sized` (configured pool size cap) and
  `worker-pool-per-request` (constructing a worker/pool per request). Fixture
  paths corrected to `scripts/__tests__/fixtures/backend-workers/` and corpus
  `backend-workers-corpus.mjs`; Phase 1 corpus count corrected to six.
- The runtime model is the one subject where a long body is justified, so this
  plan trims nothing. It adds rules and a door.
- `node-workers-no-cpu-in-handler` is the cheapest high-value rule in the backend
  area and the only one that needs no framework knowledge: `crypto.pbkdf2Sync`,
  `zlib.gzipSync` or `JSON.parse` of a large body inside a handler is the mistake
  the whole leaf exists to prevent.
