# rule-backend-express - plan

Status: `done`
Notes: Phase 4 verification green; node closed 13/13 (six Express rules; leaf 0 findings). Index row `#78`.

Area: backend, leaf. **153 lines**, one file, no `guardrails/`. It inherits the
router's six rules through `inherits: [rule-backend]`.

## Evidence base (measured 2026-10-21)

Sections: application structure, middleware pipeline, error handling, performance
tuning, request validation, graceful shutdown, file tree convention _from
rule-backend_, layered architecture.

### The section that says where it comes from

`## Express File Tree Convention (from rule-backend)` is the best-labeled section
in the catalog: it names its own source in the title. That is the pattern the
other leaves should copy instead of restating the layout.

### What it states and nothing checks

| Statement                                            | Enforced                              |
| ---------------------------------------------------- | ------------------------------------- |
| Async handler errors must reach the error middleware | **no**                                |
| The four-argument error handler is registered last   | **no**                                |
| Shutdown drains connections before the process exits | **no**                                |
| Layered architecture: routes, services, repositories | duplicate of the router's own section |

Express 5 forwards rejected promises; Express 4 does not, and a handler that
throws asynchronously silently never reaches the error middleware. That is the
most common Express bug, it is stated in the body, and no rule checks it.

## The five rules

| id                               | Rejects                                                                     | Tier | Today         |
| -------------------------------- | --------------------------------------------------------------------------- | ---- | ------------- |
| `express-async-errors-forwarded` | An async handler with no wrapper, on Express 4                              | B    | n/a           |
| `express-error-middleware-last`  | An error handler registered before routes, or with three arguments          | B    | n/a           |
| `express-graceful-shutdown`      | No SIGTERM handler, or one that exits before the server closes              | B    | n/a           |
| `express-no-sync-fs-in-handler`  | `readFileSync` and friends inside a request path                            | B    | n/a           |
| `express-owner-named`            | A section delegating validation, pooling or layout without naming the owner | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-backend` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the backend family shape; the Express leaf owns the middleware
      contract, the router owns the HTTP hardening.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/backend-express/`: `clean/`, `unwrapped-async/`,
      `error-handler-first/`, `sync-fs/`, each with a one-line `README.md`.
- [x] Five `CORPUS` pairs bound to `rule-backend-express`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-backend-express/guardrails/`: five rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-backend]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Shape

- [x] The layered-architecture section becomes a pointer at the router's
      structuring section, keeping only what Express changes.
- [x] The Express 4 versus 5 difference is stated once, next to the rule id.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-backend-express/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 129 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `express-error-handler`.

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

- Phase 4 complete: Express guardrail suite 16/16; corpus/routing/router-child
  11/11 (routing 80/101 and 98/101); Express leaf 0 findings and catalog 0 for
  the six rules; census current, lint exit 0 and `node --check` ok; no
  `typecheck` script exists.
- Phase 3 complete: Layered Architecture section becomes a pointer at
  `rule-backend`'s layout section keeping only Express wiring (Router modules,
  handlers -> services, final error middleware); Express 4 vs 5 difference
  stated once beside `express-async-errors-forwarded`; Application Structure,
  Performance Tuning, Request Validation name their owners (`rule-backend`,
  `rule-data`/`connection-pool`, `rule-backend-security`,
  `rule-data-validation`); Express leaf scan 0 findings and catalog 0 for the
  six rules.
- Phase 2 complete: six Tier B rules in
  `skills/rule-backend-express/guardrails/` (five core + backlog
  `express-error-handler`) with `_backend-express-source.js`, `index.js` and
  frontmatter listing six while keeping `inherits: [rule-backend]`; boundary
  comments separate `express-error-middleware-last` (order/arity of an existing
  handler) from `express-error-handler` (existence of a four-argument handler);
  inherited area rules (`cors-explicit`, `error-exposure`, `helmet-headers`,
  `input-validation`, `rate-limiting`, `sql-injection`) not restated; corpus
  all six 1.00/1.00; no promotion step. Catalog scan: Express leaf 4 sections
  `express-owner-named` (`Express Application Structure`, `Express Performance
Tuning`, `Express Request Validation`, `Layered Architecture`); all other
  skills 0 findings. Owner findings are Phase 3 targets.
- Phase 1 complete: fixture trees `clean/`, `unwrapped-async/`,
  `error-handler-first/`, `sync-fs/`, `missing-shutdown/`, `unnamed-owner/`,
  `missing-error-handler/` under
  `scripts/__tests__/fixtures/backend-express/` with one-line READMEs; six
  `CORPUS` pairs in `scripts/__tests__/fixtures/backend-express-corpus.mjs`
  for the five core ids and backlog `express-error-handler`, spread into
  `_scores.fixture.mjs`; six red suites fail `rule not found` (tests 6, fail 6)
  and `_accuracy` reports the six ids invented/missed until Phase 2; inherited
  area rules get no duplicate fixtures.
- Phase 0 complete: ADR 335 records the backend family shape — `rule-backend`
  is the umbrella/router and owns the six area guardrails (`cors-explicit`,
  `error-exposure`, `helmet-headers`, `input-validation`, `rate-limiting`,
  `sql-injection`); every leaf keeps `inherits: [rule-backend]` and never
  copies them; one leaf per framework/runtime; `rule-backend-express` owns the
  Express middleware contract and points at the router's layout section.
  ADR 336 records six Tier B advisory rules with dual detection and no
  promotion: `express-async-errors-forwarded`, `express-error-middleware-last`,
  `express-graceful-shutdown`, `express-no-sync-fs-in-handler`,
  `express-owner-named`, plus retained backlog `express-error-handler` as an
  extra rule with fixtures, corpus pair, suite and frontmatter; boundary
  comments planned between `express-error-middleware-last` and
  `express-error-handler`. Fixture paths corrected to
  `scripts/__tests__/fixtures/backend-express/` and corpus
  `backend-express-corpus.mjs`; suites under `packages/mcp/core`.
- `express-async-errors-forwarded` pays for the plan on its own: it is the
  difference between an error that reaches the handler and an unhandled
  rejection that takes the process down in Express 4.
- The "(from rule-backend)" label in a heading saves a reader a search. It should
  be house style, not an accident.
