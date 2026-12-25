# 309: Desktop guardrails are Tier B advisory with section and fileList detection

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: platform, desktop, guardrails, corpus, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The desktop trim and plugin split in ADR 308 need checks that keep the skill
honest after the edit: a plugin path must point to a real skill, every auxiliary
file must be declared and reachable, the inherited markup and CSS rules must
collapse to a pointer, a delegating section must name an owner, a skill id must
exist, and the target matrix must agree with the framework table. The repository
already checks guardrails through a file-local interface with an optional
injected `fileList`; some rules skip when that list is absent. The platform
desktop plan asks for six rules, all advisory, with both section/table parsing
and fileList detection.

## Decision

`rule-platform-desktop` owns six guardrails, all Tier B advisory:

| id                                | Rejects                                                            | Reads                       |
| --------------------------------- | ------------------------------------------------------------------ | --------------------------- |
| `desktop-no-ghost-plugin`         | a plugin path (`rule-mcp-x/y`) with no matching skill or folder    | `code` + `context.fileList` |
| `desktop-aux-served`              | an auxiliary file no surface reaches and the body does not declare | `context.fileList`          |
| `desktop-no-duplicate-core-rules` | a restatement of the markup and CSS rules                          | `code`                      |
| `desktop-owner-named`             | a delegating section naming no owner                               | `code`                      |
| `desktop-no-stale-skill-id`       | a `rule-mcp-...` id with no skill directory                        | `code` + `context.fileList` |
| `desktop-platform-matrix`         | a target matrix that disagrees with the framework table            | `code` (tables)             |

Detection is dual. Document and table parsing reads the skill text and compares
framework rows, target matrices, plugin paths and delegating headings; the
injected `fileList` checks whether a named skill directory or referenced file
exists. When no `fileList` is injected, the fileList-dependent rules skip and
the text and table rules still run. The rules are deterministic and per-file:
none needs a TypeScript program, a live runtime or network access.

All six rules are Tier B advisory and stay advisory; they report findings without
blocking a check and are never promoted to Tier A. Each rule gets a unit test, a
failing fixture first, and shared corpus pairs. Corpus pairs live in a dedicated
`desktop-corpus.mjs` fixture spread into the scores fixture rather than growing
the ratcheted `guardrail-corpus.mjs`; structural fixtures and skill trees live
on disk under `scripts/__tests__/fixtures/platform-desktop/` (the plan's
`tests/fixtures/...` paths are stale). The guardrails are registered in
`skills/rule-platform-desktop/guardrails/index.js` and its `SKILL.md`
frontmatter with ids equal to the exports.

## Consequences

The desktop skill adds six owned guardrails and does not change the baseline
rule count because it is not a baseline skill. The trim, plugin split and router
edits can be verified in the catalog instead of by review only. A broken plugin
path, an unserved reference or a drifted matrix becomes a visible Tier B
finding; it never blocks unrelated work. Corpus growth stays out of the
ratcheted file and follows the existing split-over-ratchet pattern.

## What would end this

The references resource is dropped and `desktop-aux-served` narrows to
"declared in the body", or the skill stops being a structural umbrella and the
six checks no longer have a subject.

## Alternatives Considered

1. Make the rules Tier A blocking (rejected: they judge catalog structure, not
   code defects, and the plan fixes all six at Tier B).
2. Detect only from `fileList` (rejected: section, table and heading checks
   need the skill text, and text-only invocations still have to report them).
3. Detect only from text parsing (rejected: a path can look valid in prose and
   point to no directory on disk).
4. Grow `guardrail-corpus.mjs` with the six pairs (rejected: the file is
   ratcheted and new corpus families use their own fixture files).
