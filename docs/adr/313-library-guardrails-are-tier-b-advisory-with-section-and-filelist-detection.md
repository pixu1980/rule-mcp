# 313: Library guardrails are Tier B advisory with section and fileList detection

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: platform, library, guardrails, corpus, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The library plan adds six checks that keep the package/API boundary and the trim
from ADR 312 honest: a local publish step where release owns it, instructions to
hand-write or format `CHANGELOG.md`, a delegated section with no owner, a stale
skill id, a second copy of the one-barrel-per-folder convention, and semver or
deprecation vocabulary that disagrees with the release owner. The repository
checks guardrails through a file-local interface with an optional injected
`fileList`; some rules skip when that list is absent. The plan asks for six
rules, all advisory, with section/table parsing plus fileList detection.

## Decision

`rule-platform-library` owns six guardrails, all Tier B advisory:

| id                               | Rejects                                                             | Reads                       |
| -------------------------------- | ------------------------------------------------------------------- | --------------------------- |
| `library-no-local-publish`       | a local publish step in a skill whose release is owned elsewhere    | `code`                      |
| `library-changelog-generated`    | instructions to hand-write or hand-format `CHANGELOG.md`            | `code`                      |
| `library-owner-named`            | a delegated section that names no owner                             | `code`                      |
| `library-no-stale-skill-id`      | a `rule-mcp-...` id in prose with no skill directory                | `code` + `context.fileList` |
| `library-no-duplicate-file-tree` | a second copy of the one-barrel-per-folder convention               | `code`                      |
| `library-semver-language`        | semver or deprecation vocabulary disagreeing with the release owner | `code`                      |

Detection is dual. Section and table parsing reads the skill text and compares
owner pointers, publish commands, changelog instructions, tree conventions and
semver/deprecation wording; the injected `fileList` checks whether a named skill
directory exists. When no `fileList` is injected, the fileList-dependent rule
skips and the text and table rules still run. The rules are deterministic and
per-file: none needs a TypeScript program, a live runtime or network access.

All six rules are Tier B advisory and stay advisory; they report findings without
blocking a check and are never promoted to Tier A. Each rule gets a unit test, a
failing fixture first, and shared corpus pairs. Corpus pairs live in a dedicated
`platform-library-corpus.mjs` fixture spread into the scores fixture rather than
growing the ratcheted `guardrail-corpus.mjs`; structural fixtures and skill trees
live on disk under `scripts/__tests__/fixtures/platform-library/` (the plan's
`tests/fixtures/...` paths are stale). The guardrails are registered in
`skills/rule-platform-library/guardrails/index.js` and its `SKILL.md` frontmatter
with ids equal to the exports.

`library-no-local-publish` can also fire on other skills that mention publishing.
The catalog scan reports those hits as documented cases; fixing them belongs to
their plans, not this one, and the rule stays advisory instead of carrying a
silent exemption list.

## Consequences

The library skill adds six owned guardrails and does not change the baseline rule
count because it is not a baseline skill. The publish/changelog contradictions
and the duplicated file-tree section can be verified in the catalog instead of
by review only. A local publish step, a hand-written changelog, an unnamed owner
or a restated tree convention becomes a visible Tier B finding; it never blocks
unrelated work. Corpus growth stays out of the ratcheted file and follows the
existing split-over-ratchet pattern.

## What would end this

The library skill stops owning the package surface, or the publishing and
changelog owners merge back into the library plan.

## Alternatives Considered

1. Make the rules Tier A blocking (rejected: they judge catalog structure and
   documentation claims, not runtime package defects, and the plan fixes all six
   at Tier B).
2. Detect only from `fileList` (rejected: publish commands, changelog
   instructions and semver wording need the skill text, and text-only invocations
   still report them).
3. Detect only from text parsing (rejected: stale ids need the skill listing,
   not prose alone).
4. Grow `guardrail-corpus.mjs` with the six pairs (rejected: the file is
   ratcheted and new corpus families use their own fixture files).
