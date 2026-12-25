# 315: Mobile guardrails are Tier B advisory with section and fileList detection

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: platform, mobile, guardrails, corpus, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The mobile plan adds a skill and four checks that keep its boundaries honest: a
Vitest test setup in an Expo or React Native project, a browser-only API used
without a native guard, a delegated section that names no owner, and a stale
skill id. The existing testing exception explains the Vitest limitation but a
note without an owner drifts; `rule-process-tdd` already cites a missing `expo`
rule. The repository checks guardrails through a file-local interface with an
optional injected `fileList`; some rules skip when that list is absent. The
plan asks for four rules, all advisory, with section parsing plus `fileList`
detection.

## Decision

`rule-platform-mobile` owns four guardrails, all Tier B advisory:

| id                         | Rejects                                                          | Reads                       |
| -------------------------- | ---------------------------------------------------------------- | --------------------------- |
| `mobile-test-runner`       | a test setup that uses Vitest in an Expo or React Native project | `code` + `context.fileList` |
| `mobile-no-web-only-api`   | a browser-only API used without a native guard                   | `code`                      |
| `mobile-owner-named`       | a delegated section naming no owner                              | `code`                      |
| `mobile-no-stale-skill-id` | a `rule-mcp-...` id with no skill directory                      | `code` + `context.fileList` |

Detection is dual. Section and text parsing reads the skill text and compares
owner pointers, browser-only API calls and Vitest setup references; the injected
`fileList` checks project markers (Expo or React Native project files) and
whether a named skill directory exists. When no `fileList` is injected, the
fileList-dependent rules skip and the text rules still run. The rules are
deterministic and per-file: none needs a TypeScript program, a live runtime or
network access.

All four rules are Tier B advisory and stay advisory; they report findings
without blocking a check and are never promoted to Tier A. Each rule gets a unit
test, a failing fixture first, and shared corpus pairs. Corpus pairs live in a
dedicated `platform-mobile-corpus.mjs` fixture spread into the scores fixture
rather than growing the ratcheted `guardrail-corpus.mjs`; structural fixtures and
skill trees live on disk under `scripts/__tests__/fixtures/platform-mobile/`
(the plan's `tests/fixtures/...` paths are stale). The guardrails are registered
in `skills/rule-platform-mobile/guardrails/index.js` and its `SKILL.md`
frontmatter with ids equal to the exports.

`mobile-test-runner` is the rule that replaces the dangling `expo` reference:
`rule-process-tdd` names it at line 85 and `rule-devops-testing` links here
instead of carrying the exception alone. The detector's
`FRAMEWORK_SKILL_MAP` gains `expo` and `react-native` only when the skill exists.

## Consequences

The new mobile skill owns four guardrails and does not change the baseline rule
count because it is not a baseline skill. A Vitest setup in a native project,
an unguarded browser API, an unnamed owner or a stale id becomes a visible Tier
B finding; it never blocks unrelated work. The catalog gains one skill, one
tool, its resources and the detector entries in Phase 3; corpus growth stays
out of the ratcheted file and follows the existing split-over-ratchet pattern.

## What would end this

`rule-process-tdd` or `rule-devops-testing` takes ownership of the testing
exception, or Expo and React Native stop being the supported mobile stack.

## Alternatives Considered

1. Make the rules Tier A blocking (rejected: they judge documentation and a
   test-runner choice, not runtime native defects, and the plan fixes all four
   at Tier B).
2. Detect only from `fileList` (rejected: browser-only API calls, owner names
   and Vitest references need the skill text).
3. Detect only from text parsing (rejected: project markers and stale ids need
   the file listing, not prose alone).
4. Grow `guardrail-corpus.mjs` with the four pairs (rejected: the file is
   ratcheted and new corpus families use their own fixture files).
