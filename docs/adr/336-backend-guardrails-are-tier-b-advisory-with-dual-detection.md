# 336: Backend guardrails are Tier B advisory with dual detection

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: backend, express, guardrails, corpus, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-backend-express` inherits the six area rules from `rule-backend`, so it
must not restate them. Its own contract needs checks for the Express failure
modes the body states but nothing measured: async handler rejections on
Express 4, the four-argument error handler registered last, graceful shutdown
on SIGTERM, synchronous filesystem calls in a request path, and the partially
red ownership rule. The plan also retains the backlog id
`express-error-handler` to implement as an extra rule. The design follows the
Tier B pattern recorded for earlier areas (ADR 330 and siblings).

## Decision

`rule-backend-express` owns six Tier B advisory rules with dual detection
(section/table parsing plus injected `fileList`/`ruleIds`), no promotion:

| id                               | Rejects                                                                  | Tier |
| -------------------------------- | ------------------------------------------------------------------------ | ---- |
| `express-async-errors-forwarded` | An async handler with no wrapper on Express 4                            | B    |
| `express-error-middleware-last`  | Error handler registered before routes or with fewer than four arguments | B    |
| `express-graceful-shutdown`      | No SIGTERM handler, or one that exits before the server closes           | B    |
| `express-no-sync-fs-in-handler`  | `readFileSync` and friends inside a request path                         | B    |
| `express-owner-named`            | A section delegating validation, pooling or layout without naming owner  | B    |
| `express-error-handler`          | Retained backlog id for the error-handler boundary contract              | B    |

All six are deterministic and per-file; none needs a live server. They stay
Tier B advisory with no promotion step; no ADR is written for promotion because
the condition never occurs. Boundary comments in
`express-error-middleware-last` and `express-error-handler` name which fires
when. Fixtures live under `scripts/__tests__/fixtures/backend-express/` and
corpus pairs in `backend-express-corpus.mjs` spread into the scores fixture
(the plan's `tests/fixtures/...` and `src/core/...` paths are stale).

## Consequences

The Express leaf gains six deterministic checks around its six inherited area
rules; middleware-order and error-handler boundaries are owned in one leaf
without copying `cors-explicit`, `error-exposure`, `helmet-headers`,
`input-validation`, `rate-limiting` or `sql-injection`.

## What would end this

The owner moves Express middleware rules into the umbrella, or promotes a
Tier B rule to a blocking gate.

## Alternatives Considered

1. Duplicate the six area rules in the Express leaf (rejected: `inherits:
[rule-backend]` already delivers them; ADR 335 keeps one owner).
2. Require a live Express server to test middleware order (rejected: static
   deterministic source rules stay offline).
3. Ignore the retained `express-error-handler` backlog id (rejected: the
   standing owner decision adds it as an extra Tier B rule with fixtures and
   suite).
