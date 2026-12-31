# 343: Server workers and browser workers are two counterpart leaves

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: backend, workers, node, runtime, family, skills, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-backend-workers` is the last Stage 8 leaf: 424 lines, `inherits:
[rule-backend]`, no guardrails, and no dispatcher row. ADR 335 fixed the backend
family shape; ADR 336 the Tier B design. The catalog has two worker leaves
pointing at each other: `rule-frontend-workers` owns browser workers
(main-thread budgets, Web Workers, CDN limits) and calls this leaf its
server-side counterpart; this leaf owns the Node runtime model and calls the
frontend leaf its counterpart. The plan asks whether ADR 335 settles that
boundary or a short leaf-boundary ADR is needed, and retains
`worker-pool-per-request` as an extra rule.

## Decision

`rule-backend-workers` adopts ADR 335 and ADR 336 and records the two-leaf
boundary:

- **Server runtime here.** This leaf owns the Node.js runtime model and worker
  contract: event loop phases, microtasks, libuv thread pool, `worker_threads`,
  piscina pools, cluster, backpressure and the worker decision framework. Its
  long explanatory body is the value and is not trimmed (424 lines).
- **Browser workers in `rule-frontend-workers`.** Main-thread work, Web Workers,
  CDN budgets and browser measurement stay with the frontend leaf. The two
  leaves cross-link as counterparts and do not duplicate each other's rules;
  this leaf's owner rule points at `rule-frontend-workers` for browser-worker
  and observability questions.
- **Family rules.** `inherits: [rule-backend]` stays and delivers the six area
  rules without copies; `rule-backend` keeps the umbrella and HTTP hardening.
  Phase 3 adds the missing `rule-mcp` dispatcher row.
- **Rules.** Six Tier B advisory rules with dual detection, no promotion: five
  core `node-workers-no-cpu-in-handler`, `node-workers-pool-sized`,
  `node-workers-transfer-detached`, `node-workers-piscina-for-pooling`,
  `node-workers-owner-named`, plus the retained backlog
  `worker-pool-per-request` as an extra rule with fixtures, corpus pair, suite
  and frontmatter. Boundary comments distinguish `node-workers-pool-sized`
  (configured pool carries a size limit) from `worker-pool-per-request`
  (constructing a worker/pool per request). Fixtures live under
  `scripts/__tests__/fixtures/backend-workers/` and corpus pairs in
  `backend-workers-corpus.mjs`; the plan's `tests/fixtures/...` and
  `src/core/...` paths are stale.

## Consequences

Server and browser worker guidance have one owner each and point at each other
instead of drifting; the last backend leaf gains six deterministic checks for
its four runtime statements and closes the retained backlog id.

## What would end this

The owner merges browser and server worker leaves, removes the Node runtime
model from this leaf, or drops inheritance from `rule-backend`.

## Alternatives Considered

1. Fold browser workers into this leaf (rejected: browser main-thread and CDN
   limits are a different runtime and already owned by `rule-frontend-workers`).
2. Point at ADR 335 only (rejected: the runtime division between the two worker
   leaves is a real boundary worth recording).
3. Ignore the retained `worker-pool-per-request` id (rejected: the standing
   owner decision adds it as an extra Tier B rule with fixtures and suite).
