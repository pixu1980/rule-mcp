# 340: A scaffolding runbook must produce code the framework leaf accepts

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: backend, node, express, scaffolding, family, skills, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-backend-node` is both a Node runtime leaf and the area's scaffolding
runbook: 392 lines plus `assets/templates/scripts/create-tool.ts` and
`create-agent.ts`. Its build order bootstraps an Express app while the catalog
already has `rule-backend-express` with its own middleware, error-handling and
shutdown rules. The plan fixes the finding: a generated app is the artifact a
reader runs unseen, so the runbook and the framework leaf must agree by a test,
not only by prose. The plan also retains four backlog ids
(`outbound-timeout`, `bounded-concurrency`, `no-sync-blocking`,
`graceful-shutdown`) to implement as extra rules.

## Decision

`rule-backend-node` adopts ADR 335 and ADR 336 and amends the family shape with
the scaffolding-runbook contract:

- **Generated code obeys the framework leaf.** A scaffolding runbook in this
  catalog must produce code the owning framework leaf accepts. The Node
  runbook's Express bootstrap follows `rule-backend-express`: wrapped async
  handlers, four-argument error handler registered last, graceful SIGTERM
  shutdown that closes before exit, no synchronous fs in handlers, and typed
  config. Phase 3 proves it with a dry run that generates the app into a temp
  directory and runs the `rule-backend-express` rules over the result; a
  disagreement fails the test instead of reaching a reader.
- **Family shape.** `rule-backend` keeps the umbrella and shared HTTP
  hardening; `inherits: [rule-backend]` stays and delivers the six area rules
  without copies. `rule-backend-node` owns Node runtime hardening and the
  scaffolding runbook; the scaffolding contract is not a second framework leaf.
- **Shipped scripts are served and run.** `node-assets-served` and
  `node-assets-run` require the two template scripts to be reachable and
  exercised by tests/dry run.
- **Rules.** Nine Tier B advisory rules with dual detection, no promotion: five
  core `node-scaffold-matches-framework-rules`, `node-assets-served`,
  `node-assets-run`, `node-env-validated-at-boot`, `node-owner-named`, plus
  the four retained backlog ids `outbound-timeout`, `bounded-concurrency`,
  `no-sync-blocking`, `graceful-shutdown` as extra rules with fixtures, corpus
  pairs, suites and frontmatter. Boundary comments distinguish
  `graceful-shutdown` (Node process/server lifecycle) from
  `express-graceful-shutdown` (Express server-specific) and `no-sync-blocking`
  (Node event-loop blocking) from `express-no-sync-fs-in-handler` (Express
  handler fs calls). Fixtures live under
  `scripts/__tests__/fixtures/backend-node/` and corpus pairs in
  `backend-node-corpus.mjs`; the plan's `tests/fixtures/...` and `src/core/...`
  paths are stale.

## Consequences

The runbook and the framework leaf can no longer drift silently: their
agreement is a rule plus a Phase 3 dry-run test. The four backlog ids close in
this plan, and the shipped scripts become visible and tested instead of
unreachable TypeScript.

## What would end this

The owner removes the scaffolding runbook from the catalog, drops the Express
framework leaf, or moves generated-app verification out of the test suite.

## Alternatives Considered

1. Keep the agreement in prose only (rejected: a reader runs the generator and
   inherits a non-conforming app).
2. Move the generator into `rule-backend-express` (rejected: scaffolding is the
   Node area leaf's runbook; the Express leaf owns the framework rules it obeys).
3. Ignore the four retained backlog ids (rejected: the standing owner decision
   adds them as extra Tier B rules with fixtures and suites).
