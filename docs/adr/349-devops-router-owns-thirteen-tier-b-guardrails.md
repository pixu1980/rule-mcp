# 349: DevOps router owns thirteen Tier B guardrails

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: devops, router, guardrails, routing, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

ADR 327 records the devops family shape (preview pipeline, Docker image
contract, observability telemetry contract, testing runners) with amendments for
Docker and observability; ADR 328 records the Tier B advisory dual-detection
design. The `rule-devops` router plan keeps its two existing secret rules and
adds routing checks plus the five retained area backlog ids
(`ci-image-digest-pinned`, `ci-no-secret-echo`, `ci-no-allow-failure`,
`ci-protected-deploy`, `ci-provenance`) under the standing owner decision. The
plan's table listed eight rules while the backlog makes thirteen, and the
router currently has two measured drifts: the deploy-preview row is missing
from the table while Quick Selection names it, and seven tags overlap leaf
subjects.

## Decision

`rule-devops` owns thirteen Tier B advisory guardrails, no promotion:

- **Two existing secret rules.** `env-gitignore` and `secret-detection` stay in
  the router; no leaf copies them.
- **Six shared router rules.** `router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`. The generic checks reuse
  `GUARDRAIL_HELPERS.router`; `router-child-listed` and
  `router-quick-selection` make the deploy-preview table-vs-Quick-Selection
  drift measurable, and `router-tag-single-owner` flags the seven subject tags
  (`ci`, `cd`, `docker`, `preview`, `testing`, `observability`, `version`)
  until Phase 3 trims tags to `devops` and `index`.
- **Five retained backlog CI rules.** `ci-image-digest-pinned` (image pinned by
  digest), `ci-no-secret-echo` (no secret echoed in logs or job output),
  `ci-no-allow-failure` (no `allow_failure: true` hiding a failing gate),
  `ci-protected-deploy` (deploy job restricted to a protected ref), and
  `ci-provenance` (build carries provenance/attestation metadata) ship as
  extra Tier B advisory rules with fixtures, corpus pairs and suites.
- **Thirteen total and paths.** Fixtures live under
  `scripts/__tests__/fixtures/devops-router/` and corpus pairs in
  `scripts/__tests__/fixtures/devops-router-corpus.mjs`; the plan's
  `tests/fixtures/...` and `src/core/...` paths are stale.

## Consequences

The devops router keeps its two secret rules and gains routing hygiene plus the
five retained CI backlog checks in one place; the count matches thirteen rule
ids. The deploy-preview drift and the seven overlapping tags become enforceable
reds paid down in Phase 3.

## What would end this

The owner moves the shared router checks into `rule-process`, moves the secret
rules into a leaf, or retires a retained backlog rule.

## Alternatives Considered

1. Keep eight and omit the five `ci-*` backlog ids (rejected: the standing
   owner decision implements every retained backlog id as Tier B).
2. Move `env-gitignore` and `secret-detection` into leaves (rejected: the router
   owns the area-level secret boundary).
3. Leave the table/Quick Selection drift to prose (rejected: the two surfaces
   already disagree; the rule keeps them equal).
