# 355: Styleguide router adopts the six shared router rules and supersedes four local proposals

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: styleguide, router, guardrails, routing, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The `rule-styleguide` router plan predates the shared router work. Its Phase 4
proposed four local rules (`router-child-coverage`, `router-link-resolves`,
`router-use-when`, `router-no-dup-rules`), with two Tier A promotions after a
100% corpus gate and a `docs/15-guardrails.md` census step. The shared router
work already owns six Tier B advisory rules in eight area routers (ADRs
346-354): `router-dead-link`, `router-tool-name`, `router-child-listed`,
`router-quick-selection`, `router-no-stale-name`, `router-tag-single-owner`.
The styleguide router has no guardrails folder today. Re-measured 2026-12-26:
all 14 `rule-styleguide-*` children are already in the router table, the
scaffolding move landed under ADR 298 (`rule-styleguide-configuration` owns the
templates, parser owner and registry key), and the hand-maintained metadata,
owner map and routing prose are still pending in Phases 1-3 as written.

## Decision

The owner chose Option 1: re-measure Phase 0 and adopt the shared set in Phase
4 instead of the local proposals.

- **Adopt the six shared router rules.** `rule-styleguide` adopts
  `router-dead-link`, `router-tool-name`, `router-child-listed`,
  `router-quick-selection`, `router-no-stale-name` and
  `router-tag-single-owner` with fixtures under
  `scripts/__tests__/fixtures/styleguide-router/`, corpus pairs in
  `scripts/__tests__/fixtures/styleguide-router-corpus.mjs` (not the ratcheted
  `guardrail-corpus.mjs`), unit suites and frontmatter listing all six ids equal
  to the exports.
- **Tier B advisory, no promotion.** All six stay Tier B advisory; the plan's
  Tier A promotion gate is retired for this router and no promotion step
  exists.
- **Four proposals superseded.** `router-child-coverage` is superseded by
  `router-child-listed`, `router-link-resolves` by `router-dead-link`,
  `router-use-when` and `router-no-dup-rules` by the shared router contract
  (they are not implemented as separate ids).
- **Docs path.** The census step targets `docs/19-guardrails.md`, not the
  stale `docs/15-guardrails.md`.
- **Phases 1-3 remain.** The table/description/tags, owner map/routing contract
  and load-order work run as written after the re-measure; the table already
  lists all 14 children, and the scaffolding move is already recorded in ADR 298.

## Consequences

The styleguide router gains the same six shared router rules as the other
routers with no duplicate implementation and no Tier A promotion; its four
local proposal ids stop competing with the shared set. Phase 4 is now bounded
to fixtures, corpus, suites, frontmatter and the generated guardrails census.

## What would end this

The owner moves the shared router rules out of `rule-process`, reintroduces a
local `router-*` rule set, or promotes a Tier B rule to blocking.

## Alternatives Considered

1. Keep the four local proposals and Tier A promotion (rejected: they duplicate
   the shared six and the owner chose Option 1).
2. Implement only `router-use-when` and `router-no-dup-rules` beside the shared
   six (rejected: no shared owner and the owner selected the shared set).
3. Defer the router rules until after Phases 1-3 (rejected: Phase 4 is the
   scheduled adoption point; Phases 1-3 stay as written).
