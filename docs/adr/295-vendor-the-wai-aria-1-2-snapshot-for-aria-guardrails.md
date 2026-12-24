# 295: Vendor the WAI-ARIA 1.2 snapshot for the ARIA guardrails

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: a11y, aria, guardrails, data, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The a11y guardrail family gained six ARIA rules that need the concrete WAI-ARIA 1.2 roles, the abstract roles authors must not use, the defined `aria-*` attributes and each role's required states. Rules import nothing and the server must answer deterministically without the network, so a rule cannot fetch the WAI-ARIA Recommendation or depend on a package installed beside the skill. The existing WCAG updater in `scripts/data/wcag/index.mjs` already vendors the WCAG 2.2 criteria through `pnpm wcag:update`.

## Decision

Extend the existing wcag-data updater to fetch the WAI-ARIA 1.2 Recommendation and write `packages/mcp/core/wcag-data/_aria.data.js` beside `_criteria.data.js`. The snapshot records 82 concrete roles, 12 abstract roles, 48 `aria-*` attributes, the required states and properties per role, and the conditional `separator` requirement. The engine injects the snapshot into rules as `ARIA_ROLES`, `ARIA_ABSTRACT_ROLES`, `ARIA_ATTRIBUTES`, `ARIA_REQUIRED` and `ARIA_CONDITIONAL_REQUIRED` on `context.helpers`; rules import nothing and stay portable. Six a11y rules read it: `a11y-redundant-role` and `a11y-aria-valid` are Tier A; `a11y-aria-required`, `a11y-aria-ref`, `a11y-heading-order` and `a11y-landmark-unique` are Tier B. Tier A rules promote only after the corpus gate reports 100 percent precision and recall.

## Consequences

The ARIA guardrails stay deterministic and offline, and refreshing the snapshot is one deliberate `pnpm wcag:update` run that updates both the WCAG and ARIA data files with their generation date. The guardrail helper contract gains five read-only values, so every layer sees the same snapshot. Abstract roles are kept for validation rather than accepted as author values; the conditional `separator` requirement needs focusability before it fires. Tier A promotion follows the same corpus gate as every other blocking rule.

## What would end this

WAI-ARIA 1.3 or a later Recommendation becomes the project's target and the updater source switches; or the required state model leaves the ARIA Recommendation and lives in a newer standards document.

## Alternatives Considered

1. Hardcode role and attribute lists inside each rule (rejected: duplicates drift between rules and cannot share one refresh).
2. Fetch the WAI-ARIA HTML from the network in the rules (rejected: non-deterministic, unavailable offline, not cacheable).
3. Depend on a parser package for role data (rejected: rules import nothing and the helper surface is the injection point).
4. Pull the WAI-ARIA 1.3/main branch data into a 1.2 target (rejected: 1.2 is the target and the extra roles belong to a later version).
