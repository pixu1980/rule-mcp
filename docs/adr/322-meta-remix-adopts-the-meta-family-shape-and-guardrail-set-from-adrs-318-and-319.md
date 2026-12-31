# 322: Meta-remix adopts the meta family shape and guardrail set from ADRs 318 and 319

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: meta, remix, guardrails, family, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The `rule-meta-remix` plan asks for the meta family shape and the Tier B
dual-detection rule design. ADR 318 fixes the family shape and ADR 319 fixes
the six family guardrails and scaffold terminator contract. The leaf matches
those ids and differs only in its kept rendering, routing and data-loading
sections, its owners and the absence of a scaffold block or auxiliary folders.

## Decision

`rule-meta-remix` adopts ADR 318 and ADR 319 without restating them.

Leaf-specific application:

- **Kept sections.** Loaders and actions, progressive enhancement, nested routes
  with layouts, resource routes and middleware, the Remix session API
  (`createCookieSessionStorage`) and the `app/routes` file shape stay in the
  body. Rendering, routing and data loading belong to the meta skills; the
  component model stays in `rule-frontend-react`; deployment becomes one line
  naming the deployment owners; the Quick Reference keeps only what the body
  still owns. The body targets about 130 lines.
- **Owners.** `rule-frontend-react` owns the component model; `rule-styleguide-*`
  own markup, CSS and accessibility; `rule-styleguide-file-tree` owns the tree
  rules; `rule-backend-security` owns session semantics; `rule-platform-web`
  owns deployment targets; `rule-devops` owns deployment operations;
  `rule-devops-testing` owns the test runner; `rule-meta` is linked from See
  also.
- **Scaffold contract.** `meta-remix` has no `## Project Scaffolding` block
  today; the family rule `meta-scaffold-terminated` stays registered and
  reports no scaffold section. A future block follows the ADR 319 contract.
- **References.** No auxiliary folders exist today; the served `references/`
  surface is available if a later phase adds files. No fallback declaration is
  needed now.
- **Existing pattern.** Its Core Rules are already one pointer to
  `rule-frontend-react` and `rule-styleguide`; that is the family pattern and
  needs no rewrite.
- **Rules and fixtures.** The same six family rules and dual detection apply:
  `meta-no-duplicate-core-rules`, `meta-no-stale-file-ref`,
  `meta-no-stale-skill-id`, `meta-owner-named`, `meta-router-linked`,
  `meta-scaffold-terminated`. Fixtures live under
  `scripts/__tests__/fixtures/meta-remix/` and corpus pairs in
  `meta-remix-corpus.mjs` spread into the scores fixture rather than the
  ratcheted `guardrail-corpus.mjs` (the plan's `tests/fixtures/...` paths are
  stale). All six are Tier B advisory with no promotion step.

## Consequences

No duplicate area ADR is written; the plan points at the existing family
decisions and records only its kept sections, owners and stale-path
corrections. The four meta leaves share one family contract while Remix keeps
its nested routing, loaders/actions, progressive enhancement and session API.

## What would end this

`rule-meta-remix` needs a rule or boundary the family set cannot express, or the
meta area merges its leaves into one skill.

## Alternatives Considered

1. Repeat ADRs 318 and 319 in full (rejected: two copies of the family decision
   drift).
2. Skip Phase 0 with no record (rejected: the two boxes need a pointer saying
   why no new ADR was needed).
3. Give meta-remix its own six-rule design (rejected: the plan shares the family
   rule set and the ids match).
