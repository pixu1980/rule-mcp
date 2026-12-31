# 351: Meta router owns eleven Tier B guardrails

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: meta, router, guardrails, routing, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The meta family shape is recorded by ADR 318 (thin leaf bodies with served
references, rendering/routing/data loading in the leaves, component model with
the framework skills, choice between the four leaves in `rule-meta`); ADR 319
records the Tier B advisory dual-detection rule design, applied to the leaves
by ADRs 320-322. The `rule-meta` router has no guardrails folder today, carries
four subject tags shared with its leaves (`ssr`, `ssg`, `islands`, `routing`),
is missing from the `rule-mcp` dispatcher, and leaves four retained area
backlog ids unregistered. (The `rule-meta` plan cites ADR 144, which is the
retired frontend leaves record; the meta family authority is ADR 318.)

## Decision

`rule-meta` owns eleven Tier B advisory guardrails, no promotion:

- **Six shared router rules.** `router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`. Generic checks reuse
  `GUARDRAIL_HELPERS.router`; `router-tag-single-owner` flags the four shared
  subject tags until Phase 3 trims the router tags to `meta`, `meta-framework`,
  `dispatcher`.
- **One platform-agent rule.** `router-no-unsupported-platform` rejects a
  framework named in the router table or tags with no skill serving it; all
  four current frameworks exist, so this is the clean counterpart of the
  platform plan's red.
- **Four retained backlog rules.** `meta-public-env-secret` (a secret value
  exposed through a public environment variable prefix),
  `meta-server-data-leak` (unfiltered server data serialized to the client),
  `hydration-safe` (browser-only globals used during render without a guard),
  `meta-route-validation` (dynamic route parameters used without validation)
  ship as extra Tier B advisory rules with fixtures, corpus pairs and suites.
- **Missing door.** `rule-meta` has no `rule-mcp` dispatcher row today; Phase 3
  adds it while keeping the family route line.
- **Eleven total and paths.** Fixtures live under
  `scripts/__tests__/fixtures/meta-router/` and corpus pairs in
  `scripts/__tests__/fixtures/meta-router-corpus.mjs`, not the ratcheted
  `guardrail-corpus.mjs`; the plan's `tests/fixtures/...` and `src/core/...`
  paths are stale.

## Consequences

The meta router gains a checked guardrail set for the first time: routing
hygiene, unsupported-platform detection and four meta-specific failure-mode
checks. The four-tag overlap and missing dispatcher row become enforceable
items paid down in Phase 3, while the four leaves stay the owners of rendering,
routing and data loading.

## What would end this

The owner moves the shared router checks into `rule-process`, drops the
meta-specific backlog rules, or folds the four meta leaves back into the
frontend area.

## Alternatives Considered

1. Keep the router unrouted and untracked (rejected: the missing dispatcher
   door and four-tag overlap are measured).
2. Skip the four retained backlog rules (rejected: the standing owner decision
   implements every retained backlog id as Tier B).
3. Put meta-specific checks in the four leaves (rejected: public env secrets,
   server data leaks, hydration safety and route validation are area-wide
   meta-framework concerns).
