# 321: Meta-nuxt adopts the meta family shape and guardrail set from ADRs 318 and 319

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: meta, nuxt, guardrails, family, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The `rule-meta-nuxt` plan asks for the meta family shape and the Tier B
dual-detection rule design. Both area decisions already exist: ADR 318 fixes the
family shape and ADR 319 fixes the six family guardrails and scaffold
terminator contract. The leaf matches those six ids and differs only in its kept
sections, its owners and the absence of a scaffold block or auxiliary folders.

## Decision

`rule-meta-nuxt` adopts ADR 318 and ADR 319 without restating them.

Leaf-specific application:

- **Kept sections.** File-based routing with typed params, SSR/SSG/hybrid
  rendering, Server Routes on Nitro, auto-imports, modules, data fetching with
  `useAsyncData` and `useFetch` stay in the body. The file tree keeps the Nuxt
  `pages/`, `server/` and `composables/` shape and links
  `rule-styleguide-file-tree`; deployment becomes one line naming
  `rule-platform-web` and `rule-devops`; the Quick Reference is trimmed to the
  kept sections. The body targets about 130 lines.
- **Owners.** `rule-frontend-vue` owns the component model; `rule-styleguide-*`
  own markup, CSS and accessibility; `rule-platform-web` owns deployment
  targets; `rule-devops` owns deployment operations; `rule-toolchain-vite`
  configures the build; `rule-meta` is linked from See also.
- **Scaffold contract.** `meta-nuxt` has no `## Project Scaffolding` block
  today; the family rule `meta-scaffold-terminated` stays registered and
  reports no scaffold section. A future block follows the ADR 319 contract.
- **References.** No auxiliary folders exist today; the served `references/`
  surface is available if a later phase adds files. No fallback declaration is
  needed now.
- **Checked non-defect.** The routing examples use arrows inside HTML comments
  (`<!-- pages/index.vue -> / -->`); that is not a fingerprint violation and no
  edit is made for it.
- **Rules and fixtures.** The same six family rules and dual detection apply:
  `meta-no-duplicate-core-rules`, `meta-no-stale-file-ref`,
  `meta-no-stale-skill-id`, `meta-owner-named`, `meta-router-linked`,
  `meta-scaffold-terminated`. Fixtures live under
  `scripts/__tests__/fixtures/meta-nuxt/` and corpus pairs in
  `meta-nuxt-corpus.mjs` spread into the scores fixture rather than the
  ratcheted `guardrail-corpus.mjs` (the plan's `tests/fixtures/...` paths are
  stale). All six are Tier B advisory with no promotion step.

## Consequences

No duplicate area ADR is written; the plan points at the existing family
decisions and records only its kept sections, owners and stale-path
corrections. The four meta leaves share one family contract while Nuxt keeps its
own routing, Nitro, auto-import and data-fetching answer.

## What would end this

`rule-meta-nuxt` needs a rule or boundary the family set cannot express, or the
meta area merges its leaves into one skill.

## Alternatives Considered

1. Repeat ADRs 318 and 319 in full (rejected: two copies of the family decision
   drift).
2. Skip Phase 0 with no record (rejected: the two boxes need a pointer saying
   why no new ADR was needed).
3. Give meta-nuxt its own six-rule design (rejected: the plan shares the family
   rule set and the ids match).
