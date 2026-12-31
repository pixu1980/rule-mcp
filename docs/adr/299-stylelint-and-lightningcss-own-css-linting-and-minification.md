# 299: Stylelint and lightningcss own CSS linting and minification

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: styleguide, css, tooling, stylelint, lightningcss, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The CSS skill states a nine-group property order, a no-`!important` policy, a relative-unit rule and a no-truncation rule, but the tooling paragraph only named a generic preprocessor and postprocessor. Nothing enforced the order, and two tools could disagree about which declarations belong to this skill and which formatting rules belong to Prettier. Stylelint is a new dependency for CSS linting; lightningcss is the minifier and prefixer that fits the bundler plans.

## Decision

Stylelint is the CSS linter, with `stylelint-order`'s `order/properties-order` rule encoding the nine property groups documented in `skills/rule-styleguide-css/SKILL.md`: custom properties, positioning, layout/display, visibility, box model, colors/backgrounds, typography, transforms/motion, behavior/helpers. Configure only the rules this skill states (property order, duplicate declarations, descending specificity, comment policy) and leave formatting to Prettier. Lightningcss handles minification and vendor prefixes from the same browser target the project declares, so the CSS toolchain reads the support floor from `rule-styleguide-baseline` instead of keeping a second list. Stylelint and stylelint-order are dev dependencies only when a project enables CSS linting, pinned exactly under `pkg-exact-versions`; this repository records the choice here.

## Consequences

A declaration out of order is a lint failure rather than a review comment, and Prettier stays the single formatter. Lightningcss prefixes and minifies against the declared target, so a project does not maintain a duplicate browser list beside its bundler configuration. The new dependency is explicit in the ADR and exact-pinned in projects that adopt it; projects without CSS linting are not forced to install it.

## What would end this

Stylelint adds a rule set that covers this skill's policy with no order plugin, lightningcss is replaced by a bundler that reads the same target without a separate pass, or the skill splits its CSS lint rules into a separate tooling skill.

## Alternatives Considered

1. Prettier alone (rejected: Prettier formats, it does not enforce declaration order or CSS policy).
2. A bespoke regex linter for order (rejected: stylelint already has the order plugin and reporting surface).
3. Duplicating the property order in a second config (rejected: the skill and config would drift silently).
