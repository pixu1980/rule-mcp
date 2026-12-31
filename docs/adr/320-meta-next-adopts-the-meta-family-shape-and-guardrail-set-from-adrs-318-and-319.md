# 320: Meta-next adopts the meta family shape and guardrail set from ADRs 318 and 319

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: meta, next, guardrails, family, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The `rule-meta-next` plan asks for two area decisions: the meta family shape
shared with the other three leaves, and the Tier B dual-detection rule design.
Both were already recorded while executing `rule-meta-astro`: ADR 318 fixes the
family shape (thin body, served `references/` where auxiliary files exist,
named outside owners, dispatcher reachability, one family rule set, shared
delivery cadence) and ADR 319 fixes the six family guardrails, dual section/
table plus `fileList` detection, and the scaffold terminator contract. The
plan's rule table matches those six ids and `meta-next` differs only in which
sections it keeps and which owners it names.

## Decision

`rule-meta-next` adopts ADR 318 and ADR 319 without restating their decisions.

Leaf-specific application:

- **Kept sections.** App Router, server versus client components, data fetching
  and caching, API routes, middleware and static export stay in the body. The
  file tree keeps only the `app/` conventions and links
  `rule-styleguide-file-tree`; images keep the `next/image` API and link
  `rule-platform-web` for budgets; environment names
  `rule-styleguide-configuration`; deployment names `rule-platform-web` and
  `rule-devops`. The body targets about 120 lines plus pointers.
- **Owners.** `rule-frontend-react` owns the component model; `rule-devops-testing`
  owns the runner; `rule-platform-web` owns deployment, budgets and image
  policy; `rule-styleguide-configuration` owns environment handling; `rule-meta`
  is linked from See also.
- **Scaffold contract.** `meta-next` has no `## Project Scaffolding` block today;
  the family rule `meta-scaffold-terminated` stays registered and reports no
  scaffold section. A future block follows the ADR 319 contract.
- **References.** `meta-next` has no auxiliary folders today; the served
  `references/` surface is available if a later phase adds files. No fallback
  declaration is needed now.
- **Rules and fixtures.** The same six family rules and dual detection apply:
  `meta-no-duplicate-core-rules`, `meta-no-stale-file-ref`,
  `meta-no-stale-skill-id`, `meta-owner-named`, `meta-router-linked`,
  `meta-scaffold-terminated`. Fixtures live under
  `scripts/__tests__/fixtures/meta-next/` and corpus pairs in
  `meta-next-corpus.mjs` spread into the scores fixture rather than the
  ratcheted `guardrail-corpus.mjs` (the plan's `tests/fixtures/...` paths are
  stale). All six are Tier B advisory with no promotion step.

## Consequences

No duplicate area ADR is written; the next-node plan points at the existing
family decisions and records only its kept sections, owners and stale-path
corrections. The four meta leaves share one rule set and one boundary, and
`rule-meta-next` keeps the framework-specific contract a Next.js reader needs.

## What would end this

`rule-meta-next` needs a rule or boundary that the family set cannot express, in
which case it gets a leaf-specific ADR and the family decision is revisited;
or the meta area merges the leaves into one skill.

## Alternatives Considered

1. Repeat ADRs 318 and 319 in full for this leaf (rejected: two copies of one
   decision drift and hide which leaf differs).
2. Skip Phase 0 with no written record (rejected: the plan's two Phase 0 boxes
   and the reader need a pointer that says why no new ADR was required).
3. Give meta-next its own six-rule design (rejected: the plan explicitly shares
   the meta rule set and the ids match).
