# 317: Web umbrella guardrails are Tier B advisory with section, table and fileList detection

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: platform, web, guardrails, corpus, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The web plan adds six checks that keep the umbrella thin after ADR 316: a
second framework chooser outside `rule-frontend`, a scaffold block whose heading
the parser cannot read, a stale skill id, a delegating section with no owner,
performance numbers restated outside the budget table, and the zero-classes,
zero-inline, flex-first or semantic-HTML core rules copied here. `Zero CSS
classes` and `Flex first` appear in ten skills, so the duplication rule is red on
arrival for eight other skills; the scaffold heading is red here and in
`rule-frontend-react`. The repository checks guardrails through a file-local
interface with an optional injected `fileList`; some rules skip when that list
is absent. The plan fixes six rules, all Tier B.

## Decision

`rule-platform-web` owns six guardrails, all Tier B advisory:

| id                                 | Rejects                                                                 | Reads                       |
| ---------------------------------- | ----------------------------------------------------------------------- | --------------------------- |
| `platform-no-second-chooser`       | a framework-selection table outside `rule-frontend`                     | `code` (tables)             |
| `platform-scaffold-heading`        | a scaffold block whose heading the parser cannot read                   | `code` (headings)           |
| `platform-no-stale-skill-id`       | a `rule-mcp-...` id in prose that matches no skill directory            | `code` + `context.fileList` |
| `platform-owner-named`             | a delegating section that names no owner                                | `code`                      |
| `platform-budget-single-source`    | the performance numbers restated outside the budget table               | `code`                      |
| `platform-no-duplicate-core-rules` | a restatement of zero-classes, zero-inline, flex-first or semantic-HTML | `code`                      |

Detection is dual. Section and table parsing reads the skill text and compares
framework tables, scaffold headings, owner pointers, budget numbers and core-rule
lines; the injected `fileList` checks whether a named skill directory exists.
When no `fileList` is injected, the fileList-dependent rule skips and the text
and table rules still run. The rules are deterministic and per-file: none needs
a TypeScript program, a live runtime or network access. `platform-scaffold-heading`
reads headings so a scaffold block `## Project Scaffolding` can land in the
template catalog; `platform-no-second-chooser` leaves `rule-frontend` as the one
framework chooser owner.

All six rules are Tier B advisory and stay advisory; they report findings without
blocking a check and are never promoted to Tier A. Each rule gets a unit test, a
failing fixture first, and shared corpus pairs. Corpus pairs live in a dedicated
`platform-web-corpus.mjs` fixture spread into the scores fixture rather than
growing the ratcheted `guardrail-corpus.mjs`; structural fixtures and skill trees
live on disk under `scripts/__tests__/fixtures/platform-web/` (the plan's
`tests/fixtures/...` paths are stale). The guardrails are registered in
`skills/rule-platform-web/guardrails/index.js` and its `SKILL.md` frontmatter
with ids equal to the exports.

`platform-no-duplicate-core-rules` is scoped to this skill's fix, and the known
duplication in the other eight skills stays documented; if the hits are real, it
ships with a grandfathering list like the one `adr-legacy` uses, and the frontend
area fixes the rest in its own plans.

## Consequences

The web umbrella adds six owned guardrails and does not change the baseline rule
count because it is not a baseline skill. The trim to about 80 lines can be
verified in the catalog instead of by review only. A second chooser, an unreadable
scaffold heading, an unnamed owner, a restated budget or duplicated core rules
becomes a visible Tier B finding; it never blocks unrelated work. Corpus growth
stays out of the ratcheted file and follows the existing split-over-ratchet
pattern.

## What would end this

The template catalog stops using the scaffold heading convention, or the umbrella
stops owning the four ADR 316 sections.

## Alternatives Considered

1. Make the rules Tier A blocking (rejected: they judge catalog structure and
   documentation claims, not runtime web defects, and the plan fixes all six at
   Tier B).
2. Detect only from `fileList` (rejected: framework tables, scaffold headings,
   budgets and core-rule lines need the skill text).
3. Detect only from text parsing (rejected: stale skill ids need the skill
   listing, not prose alone).
4. Grow `guardrail-corpus.mjs` with the six pairs (rejected: the file is
   ratcheted and new corpus families use their own fixture files).
