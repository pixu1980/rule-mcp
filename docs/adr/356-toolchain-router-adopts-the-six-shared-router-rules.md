# 356: Toolchain router adopts the six shared router rules and supersedes its local proposals

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: toolchain, router, guardrails, routing, bundler, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The `rule-toolchain` router owns five bundler family guardrails shipped under
ADR 269 (`bundler-no-public-secret`, `bundler-dev-not-exposed`,
`bundler-target-declared`, `bundler-io-declared`,
`bundler-sourcemap-policy`), with Vite, Rspack and Parcel inheriting them. Its
plan predates the shared router work and proposed local router-integrity rules
(`router-link-resolves`, `router-child-coverage`, `router-use-when`,
`router-no-dup-rules`), two local toolchain rules (`toolchain-no-webpack`,
`toolchain-no-prescribed-default`), Tier A promotion after a corpus gate, and a
stale `docs/15-guardrails.md` census step. The six shared Tier B advisory
router rules already exist (ADRs 346-355), the census route-table generator
exists, and the guardrails document is `docs/19-guardrails.md`. Re-measured
2026-12-26: ten `rule-toolchain-*` children all appear in five hand-written
tables, with no generated block yet; the comparison section still prescribes
the stale Prettier + ESLint default and a `webpack-compatible` reference
remains; cross-references to `rule-styleguide-configuration` and
`rule-styleguide-git` are absent.

## Decision

The owner's standing decision for toolchain and ui is the styleguide solution
(Option 1): re-measure and adopt the shared six instead of the local proposals.

- **Adopt the six shared router rules.** `rule-toolchain` adopts
  `router-dead-link`, `router-tool-name`, `router-child-listed`,
  `router-quick-selection`, `router-no-stale-name` and
  `router-tag-single-owner` with fixtures under
  `scripts/__tests__/fixtures/toolchain-router/`, corpus pairs in
  `scripts/__tests__/fixtures/toolchain-router-corpus.mjs` (not the ratcheted
  `guardrail-corpus.mjs`), six suites and frontmatter listing all eleven ids
  alongside the five bundler rules.
- **Tier B advisory, no promotion.** All six shared router rules (and the
  existing bundler family rules) stay Tier B advisory; the Tier A promotion
  gate and severity precondition are retired.
- **Local proposals superseded.** `router-link-resolves` -> `router-dead-link`;
  `router-child-coverage` -> `router-child-listed`; `router-use-when` and
  `router-no-dup-rules` -> the shared router contract; `toolchain-no-webpack`
  and `toolchain-no-prescribed-default` are not implemented as separate ids
  (the webpack mention and stale default are cleaned in Phase 1 prose).
- **Bundler family ownership stays.** ADR 269 remains the family record; the
  five bundler rules stay owned by `rule-toolchain` and inherited by Vite,
  Rspack and Parcel.
- **Generated route table and docs path.** Workstream C uses the existing
  census `_route-tables` generator; Phase 3 targets `docs/19-guardrails.md`.

## Consequences

The toolchain router adopts the same six shared router rules as the other
routers without duplicating implementations or promoting Tier A rules; its
local proposal ids stop competing. The existing bundler family contract stays
intact, and the generated route table plus prose cleanup remain in Phases 1
and 3.

## What would end this

The owner moves the shared router rules out of `rule-process`, reintroduces a
local `router-*` or `toolchain-no-*` rule set, or drops the bundler family
guardrails.

## Alternatives Considered

1. Keep the local router-integrity and toolchain rules and Tier A promotion
   (rejected: duplicates the shared six and the owner chose the standing
   styleguide solution).
2. Implement only `toolchain-no-webpack` and `toolchain-no-prescribed-default`
   beside the shared six (rejected: no shared owner and neither is a shared
   rule; the prose cleanup handles the stale default).
3. Move the bundler family rules to another skill (rejected: ADR 269 keeps
   them owned by this router).
