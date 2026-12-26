# rule-backend-hono - plan

Status: `done`
Notes: Phase 4 verification green; node closed 12/12 (five Hono rules; leaf 0 findings, catalog 0). Index row `#75`.

Area: backend, leaf. **89 lines**, one file, no `guardrails/`. It inherits the
router's six rules through `inherits: [rule-backend]`.

## Evidence base (measured 2026-10-21)

Sections: Hono architecture, request validation, performance characteristics,
multi-runtime deployment, RPC client, testing.

The property that matters: Hono runs **everywhere** (Node, Bun, Deno, Cloudflare
Workers), and the router's six rules assume a Node server with helmet and CORS
middleware. Two of them (`helmet-headers`, `cors-explicit`) have a different
shape on an edge runtime, and `rate-limiting` usually has to run somewhere other
than the handler. That translation deserves a paragraph in the ADR instead of a
silent mismatch.

What it states and nothing checks:

| Statement                                                     | Enforced |
| ------------------------------------------------------------- | -------- |
| Bindings are typed per runtime, not read as `any`             | **no**   |
| Middleware order matters: auth before body parsing            | **no**   |
| The RPC client is the contract; no hand-written fetch wrapper | **no**   |

## The four rules

| id                         | Rejects                                                                         | Tier | Today         |
| -------------------------- | ------------------------------------------------------------------------------- | ---- | ------------- |
| `hono-bindings-typed`      | `c.env` read as `any`, or a binding declared without a type                     | B    | n/a           |
| `hono-middleware-order`    | Auth or validation registered after the handler that needs it                   | B    | n/a           |
| `hono-runtime-portability` | A Node-only API in a leaf that claims multi-runtime support                     | B    | n/a           |
| `hono-owner-named`         | A section delegating rate limiting, headers or pooling without naming the owner | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-backend` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the backend family shape, including how the router's HTTP
      hardening rules translate to an edge runtime.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/backend-hono/`: `clean/`, `untyped-bindings/`,
      `wrong-middleware-order/`, `node-only-api/`, each with a one-line `README.md`.
- [x] Five `CORPUS` pairs bound to `rule-backend-hono` (four core + backlog `hono-secure-headers`).
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-backend-hono/guardrails/`: four rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-backend]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Shape

- [x] The multi-runtime section says which of the six inherited rules it changes
      and how, so the reader does not have to infer it.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-backend-hono/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 129 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `hono-secure-headers`.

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

- Phase 4 complete: Hono guardrail suite 10/10; corpus/routing/router-child
  11/11 (routing 80/101 and 98/101); Hono leaf 0 findings and catalog 0 for
  the five rules; census current, lint exit 0 and `node --check` ok; no
  `typecheck` script exists.
- Phase 3 complete: Hono Multi-Runtime Deployment tabulates how the six
  inherited rules change shape per ADR 338 (`helmet-headers` →
  `hono/secure-headers`, `cors-explicit` → `hono/cors` explicit origins,
  `rate-limiting` → edge/gateway/WAF/shared store, `error-exposure` →
  `app.onError`, `input-validation` → Zod/`@hono/zod-openapi` unchanged,
  `sql-injection` → parameterized D1/Hyperdrive bindings unchanged); Hono
  Request Validation names `rule-data-validation` and `rule-backend-security`
  (`hono-owner-named` cleared). Leaf measured 113 lines; leaf 0 findings,
  catalog 0.
- Phase 2 complete: five Tier B rules in
  `skills/rule-backend-hono/guardrails/` (four core + retained backlog
  `hono-secure-headers`) with `_backend-hono-source.js`, `index.js` and
  frontmatter listing five while keeping `inherits: [rule-backend]`; boundary
  comment separates `hono-secure-headers` (Hono secureHeaders middleware
  wiring) from inherited `helmet-headers` (header policy); inherited area rules
  not restated (translated per ADR 338); corpus all five 1.00/1.00; no promotion
  step. Catalog scan: Hono leaf 1 section `hono-owner-named` (`Hono Request
Validation`); all other skills 0 findings. Owner finding is a Phase 3 target.
- Phase 1 complete: fixture trees `clean/`, `untyped-bindings/`,
  `wrong-middleware-order/`, `node-only-api/`, `unnamed-owner/`,
  `missing-secure-headers/` under
  `scripts/__tests__/fixtures/backend-hono/` with one-line READMEs; five
  `CORPUS` pairs in `scripts/__tests__/fixtures/backend-hono-corpus.mjs` for
  four core ids and backlog `hono-secure-headers`, spread into
  `_scores.fixture.mjs`; five red suites fail `rule not found` (tests 5, fail 5) and `_accuracy` reports the five ids invented/missed until Phase 2;
  inherited area rules get no duplicate fixtures.
- Phase 0 complete: ADR 338 adopts ADR 335/336 and amends the family reading
  for the multi-runtime edge leaf — `inherits: [rule-backend]` keeps the six
  area rules one owner; Hono translates enforcement without copying:
  `helmet-headers` via `hono/secure-headers`, `cors-explicit` via `hono/cors`
  with explicit origins, `rate-limiting` at the edge/gateway/WAF or shared
  store (not an in-memory isolate handler), `error-exposure` via `app.onError`,
  `input-validation` via Zod/`@hono/zod-openapi`, `sql-injection` via
  parameterized queries on D1/Hyperdrive bindings. Hono leaf owns typed
  `c.env` bindings, middleware order, runtime portability and RPC type sharing;
  Phase 3 multi-runtime section names which of the six rules change shape.
  Five Tier B advisory rules, no promotion: `hono-bindings-typed`,
  `hono-middleware-order`, `hono-runtime-portability`, `hono-owner-named`, plus
  retained backlog `hono-secure-headers` with fixtures, corpus pair, suite and
  frontmatter (boundary comment vs inherited `helmet-headers` planned for Phase
  2). Fixture paths corrected to `scripts/__tests__/fixtures/backend-hono/` and
  corpus `backend-hono-corpus.mjs`; suites under `packages/mcp/core`.
- 89 lines, six sections, no duplication: the leaf is in good shape. The only
  real design work is the Node-assumption in the inherited rules.
- `hono-runtime-portability` keeps the multi-runtime claim honest and is the rule
  a reviewer benefits from most.
