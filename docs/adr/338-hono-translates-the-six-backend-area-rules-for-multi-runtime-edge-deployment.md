# 338: Hono translates the six backend area rules for multi-runtime edge deployment

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: backend, hono, edge, workers, family, skills, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-backend-hono` is the next backend leaf: 89 lines, `inherits: [rule-backend]`,
no `guardrails/`, claiming multi-runtime deployment on Node.js, Bun, Deno and
Cloudflare Workers. ADR 335 fixed the backend family shape and ADR 336 the Tier
B design; the Hono plan asks how the router's six inherited rules hold for a
multi-runtime leaf. They were written assuming a Node server with helmet and
CORS middleware; two (`helmet-headers`, `cors-explicit`) have a different
middleware shape on Hono, and `rate-limiting` usually runs at the edge/gateway
instead of inside a stateless handler. That translation deserves an amendment
rather than a silent mismatch.

## Decision

`rule-backend-hono` adopts ADR 335 and ADR 336 and amends the family reading
for the multi-runtime edge leaf:

- **Area rules stay inherited, not copied.** `inherits: [rule-backend]` keeps
  the six area rules one owner. The Hono leaf translates their enforcement,
  never their count:
  - `helmet-headers`: Node uses `helmet`; Hono uses `hono/secure-headers` (or
    equivalent response-header middleware) at the application boundary.
  - `cors-explicit`: `hono/cors` with an explicit `origin` list, never `*` for
    credentialed routes.
  - `rate-limiting`: in edge or serverless isolates an in-memory limiter does
    not span instances; the limit belongs at the edge/gateway/WAF or a shared
    store, and the leaf names that owner instead of pretending a handler
    limiter works.
  - `error-exposure`: `app.onError` returns stable error codes without stack
    traces or secrets, same requirement as Node.
  - `input-validation`: Zod + `@hono/zod-openapi` at the route boundary,
    unchanged requirement.
  - `sql-injection`: parameterized queries stay mandatory across D1/Hyperdrive
    and other edge bindings.
- **Leaf contract.** `rule-backend-hono` owns Hono specifics: typed `c.env`
  bindings, middleware order (auth before body parsing), runtime portability
  (no Node-only APIs), and RPC client type sharing. Phase 3's multi-runtime
  section names which of the six inherited rules change shape and how.
- **Rules.** Five Tier B advisory rules with dual detection, no promotion:
  `hono-bindings-typed`, `hono-middleware-order`,
  `hono-runtime-portability`, `hono-owner-named`, plus the retained backlog
  `hono-secure-headers` as an extra rule with fixtures, corpus pair, suite and
  frontmatter. Boundary comments record that `hono-secure-headers` checks the
  Hono middleware wiring while inherited `helmet-headers` owns the header
  policy. Fixtures live under `scripts/__tests__/fixtures/backend-hono/` and
  corpus pairs in `backend-hono-corpus.mjs`; the plan's `tests/fixtures/...` and
  `src/core/...` paths are stale.

## Consequences

The multi-runtime leaf inherits the same six area rules with the edge
translation recorded once instead of a Node-only assumption. The five
deterministic rules keep the portability and binding claims honest, and the
retained `hono-secure-headers` id closes in this plan.

## What would end this

The owner drops multi-runtime support, moves Hono under a Node-only umbrella,
or removes inheritance from `rule-backend`.

## Alternatives Considered

1. Copy the six area rules into Hono (rejected: ADR 335 keeps one owner).
2. Pretend edge runtimes need no rate limiting (rejected: limits live at the
   edge/gateway or shared store and must still be named).
3. Ignore the retained `hono-secure-headers` id (rejected: the standing owner
   decision adds it as an extra Tier B rule with fixtures and suite).
