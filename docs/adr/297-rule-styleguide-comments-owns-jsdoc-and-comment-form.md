# 297: rule-styleguide-comments owns JSDoc and comment form

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: styleguide, comments, jsdoc, guardrails, ownership, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The JSDoc section and the `jsdoc-required` guardrail lived in `rule-styleguide-javascript`, while `rule-styleguide-comments` owns what a comment says and the rules against commented-out code, future-use code and change history. Seven frontend skills pointed at `javascript.md` for the JSDoc requirement. Two owners for the same comment question meant the section, the rule and the skill frontmatter could drift independently.

## Decision

`rule-styleguide-comments` owns JSDoc form and content together with comment policy. The `jsdoc-required` rule module moves into its guardrails folder, the comments frontmatter declares it, and the javascript frontmatter drops it. The JSDoc section lives in the comments skill before See also; the seven frontend skills point at `comments.md`; javascript keeps its code rules and points here for comments. The rule behavior and test contract stay unchanged. The comments skill also owns the new license header, pending marker, suppression reason and deprecated successor rules; Tier A rules promote only after a 100 percent corpus precision and recall gate.

## Consequences

One skill owns comment form and content: JSDoc, comment history, license headers, pending markers, suppressions and deprecation. The javascript skill no longer mixes comment policy into code rules, and the frontend pointers name the single owner. Existing corpus pairs for `jsdoc-required` move under `rule-styleguide-comments`, and the false-positive test checks the rule through that skill. The guardrail loader sees no drift between the two frontmatters.

## What would end this

The engine splits comment policy from language styleguides into a separate meta skill, or another skill takes ownership of JSDoc syntax while comments keeps prose policy.

## Alternatives Considered

1. Keep JSDoc in `rule-styleguide-javascript` (rejected: two owners for comment form and content drifted).
2. Duplicate `jsdoc-required` in both skills (rejected: two copies of a baseline rule drift and conflict on updates).
3. Move only the JSDoc prose and leave the rule in javascript (rejected: ownership split between documentation and enforcement).
