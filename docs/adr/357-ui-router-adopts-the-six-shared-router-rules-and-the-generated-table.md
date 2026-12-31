# 357: Ui router adopts the six shared router rules and the generated table

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: ui, router, guardrails, routing, census, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The `rule-ui` router plan predates the shared router work and the census
route-table generator. Its Phase 3 proposed four local ids
(`ui-router-link-resolves`, `ui-router-child-coverage`,
`ui-router-no-dup-rules`, `ui-router-use-when`), Tier A promotion after a 100%
corpus gate, and a `docs/15-guardrails.md` census step. Phase 2 proposed a new
routing-table generator wired into `prebuild`, while
`scripts/reports/census/_route-tables` already generates route tables from the
skill listing. Re-measured 2026-12-26: `rule-ui` has one prefix child
(`rule-ui-design-system`), the routing contract is still hand-written with no
census markers, the nine UI constraints are restated in prose (owners spread
across `rule-styleguide-css`, `-html`, `-a11y`, `-naming`, `-file-tree` and
`rule-ui-design-system`), there is no decision tree, `rule_tool_detect` step or
prompt-example table, no See also to `rule-meta`, four tags overlap the leaf
(`ui`, `frontend`, `design-system`, `accessibility`), no guardrails folder and
`ROUTER_GAPS` is `{}`. The owner's standing decision for toolchain and ui is
the styleguide solution.

## Decision

`rule-ui` follows the same router solution:

- **Adopt the six shared router rules.** `rule-ui` adopts `router-dead-link`,
  `router-tool-name`, `router-child-listed`, `router-quick-selection`,
  `router-no-stale-name` and `router-tag-single-owner` with fixtures under
  `scripts/__tests__/fixtures/ui-router/`, corpus pairs in
  `scripts/__tests__/fixtures/ui-router-corpus.mjs` (not the ratcheted
  `guardrail-corpus.mjs`), six suites and frontmatter listing all six ids equal
  to the exports.
- **Tier B advisory, no promotion.** The shared rules stay Tier B advisory; the
  plan's Tier A promotion gate and repository-integrity fallback test are
  retired.
- **Local proposals superseded.** `ui-router-link-resolves` -> `router-dead-link`,
  `ui-router-child-coverage` -> `router-child-listed`, `ui-router-no-dup-rules`
  and `ui-router-use-when` -> the shared router contract (not separate ids).
- **Generated table reuses census.** The routing table is rendered between
  census markers through the existing `_route-tables` generator; no second
  generator or `prebuild` wiring is added. The generator produces the
  skill/Tool/Frameworks/Purpose table from the listing; the intent/companion
  table stays editorial guidance outside the generated block.
- **Docs path.** The census step targets `docs/19-guardrails.md`.
- **Phases 1-4 otherwise remain as written**, subject to verification of the
  re-measured state.

## Consequences

The last area router adopts the same six shared Tier B router rules as the rest
of Stage 10 with no duplicate local ids and no Tier A promotion. The route
table uses the census generator already proven on the other routers, and the
remaining content work (owner index, decision tree, description/See also,
tag trim) stays in Phases 1-4.

## What would end this

The owner moves the shared router rules out of `rule-process`, reintroduces the
`ui-router-*` local rules, or writes a separate routing-table generator outside
census.

## Alternatives Considered

1. Keep the four `ui-router-*` rules and Tier A promotion (rejected: duplicates
   the shared six and the owner chose the standing styleguide solution).
2. Write a new `scripts/reports/routing-table` generator and wire it into
   `prebuild` (rejected: `_route-tables` already exists and is the shared
   mechanism).
3. Keep the nine constraints in `rule-ui` (rejected: the styleguides and design
   system own the rules; the router indexes them).
