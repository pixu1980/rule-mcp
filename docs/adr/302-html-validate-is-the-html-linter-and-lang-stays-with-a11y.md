# 302: HTML-validate is the HTML linter and lang stays with a11y

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: styleguide, html, validation, a11y, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-styleguide-html` said W3C markup validation was mandatory but named no tool and no CI gate. Its boilerplate also listed `lang`, while `rule-styleguide-a11y` already owns `a11y-html-lang`. HTML-validate is not installed in the repository; the W3C Markup Validation Service and the Nu Html Checker need a network request and do not carry this repository's rules.

## Decision

HTML-validate is the static HTML linter. It runs in CI with a committed configuration, and its rule catalog is cited by the skill. The W3C Markup Validation Service and the Nu Html Checker are the manual reference when a rule is unclear or before publishing an unusual document. HTML-validate is a deliberately added dev dependency, exact-pinned when the configuration and CI gate are installed.

`rule-styleguide-html` owns structure, semantics, modern elements, media, forms, metadata and validation. `rule-styleguide-a11y` owns attribute-level accessibility: `lang` stays with `a11y-html-lang`, form labels with `a11y-form-label` and image `alt` with `a11y-img-alt`. The `html-boilerplate` guardrail checks doctype, charset, viewport and title only; it does not duplicate the `lang` check. Element behavior is verified against WHATWG HTML and documented through MDN HTML.

**Amendment 2026-12-25 (Phase 3 fixture):** the HTML-validate fixture runs version `11.30.0` through `pnpm dlx` over `scripts/__tests__/fixtures/html/` with `--rule=void-style:off`, because the fixture follows the Prettier self-closing void-tag style. It reports zero errors. The exact dev dependency, committed configuration and CI step are still to be installed; this amendment records the version the fixture was verified with.

## Consequences

A page with missing `lang` gets one finding from the a11y family, not two from two skills. The CI gate is offline, runs against a committed configuration and can enforce repository rules beside the HTML standard. Validation no longer means a manual W3C request for every change; W3C and Nu remain the independent reference. The repository takes on one new exact-pinned dev dependency and one configuration file.

## What would end this

HTML-validate is replaced by another linter with the same rules, the configuration is dropped in favor of a network-only validator, or the a11y skill no longer owns `lang` and the accessibly related attributes.

## Alternatives Considered

1. W3C Markup Validation Service only (rejected: network dependency, no repository rules and no CI configuration).
2. Duplicate the `lang` check inside `html-boilerplate` (rejected: two owners for one attribute and two findings for one defect).
3. Hand-written regex linter for all HTML rules (rejected: HTML-validate already carries the rule catalog and config).
