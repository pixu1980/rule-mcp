# 319: Meta guardrails are Tier B advisory with section, table and fileList detection and a scaffold terminator

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: meta, astro, guardrails, scaffold, corpus, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The meta family needs a shared rule set that keeps the thin-body shape from
ADR 318 honest. The Astro leaf shows the failures: six copied Core Rules, a leaf
that never links the `rule-meta` dispatcher, sections that delegate without
naming an owner, three references to files that do not exist, and a scaffold
block whose `## Guardrails` heading sits before `## Project Scaffolding`. The
scaffold parser searches for the end marker after the start marker, fails to
find it, and returns 347 lines to EOF instead of the block. That is a parser
contract defect, not an Astro-only problem. The repository checks guardrails
through a file-local interface with an optional injected `fileList`; some rules
skip when that list is absent.

## Decision

The meta family owns six guardrails, all Tier B advisory:

| id                             | Rejects                                                  | Reads                       |
| ------------------------------ | -------------------------------------------------------- | --------------------------- |
| `meta-no-duplicate-core-rules` | a restatement of the markup and CSS rules                | `code`                      |
| `meta-router-linked`           | a meta leaf that does not link `rule-meta`               | `code`                      |
| `meta-owner-named`             | a delegated section naming no owner                      | `code`                      |
| `meta-no-stale-file-ref`       | a reference to a file that does not exist                | `code` + `context.fileList` |
| `meta-no-stale-skill-id`       | a `rule-mcp-...` id with no skill directory              | `code` + `context.fileList` |
| `meta-scaffold-terminated`     | a `## Project Scaffolding` block the parser cannot close | `code`                      |

Detection is dual. Section and table parsing reads the skill text and compares
core-rule lines, router links, owner pointers and scaffold headings; the
injected `fileList` checks that a referenced file and a named skill directory
exist. When no `fileList` is injected, the fileList-dependent rules skip and the
text and table rules still run. The rules are deterministic and per-file: none
needs a TypeScript program, a live runtime or network access.

**Scaffold contract.** The parser starts at `## Project Scaffolding` and ends
at `## Guardrails`; the terminator must come after the start. A skill with a
scaffold block either places `## Project Scaffolding` above `## Guardrails` or
gives the block an explicit end marker the parser honours.
`meta-scaffold-terminated` rejects a start with no closing marker after it.
Phase 3 asserts the extracted Astro block is shorter than the body and contains
no See-also link, and reports the same check across every skill with a scaffold
block so the next unterminated block fails on the day it is written.

All six rules are Tier B advisory and stay advisory; they report findings
without blocking a check and are never promoted to Tier A. Each rule gets a
unit test, a failing fixture first, and shared corpus pairs. Corpus pairs live
in a dedicated `meta-astro-corpus.mjs` fixture spread into the scores fixture
rather than growing the ratcheted `guardrail-corpus.mjs`; structural fixtures
and skill trees live on disk under `scripts/__tests__/fixtures/meta-astro/`
(the plan's `tests/fixtures/...` paths are stale). The guardrails are registered
in `skills/rule-meta-astro/guardrails/index.js` and its `SKILL.md` frontmatter
with ids equal to the exports. The six ids are the family set shared with the
other three leaves (ADR 318).

## Consequences

`rule-meta-astro` adds six owned guardrails and does not change the baseline
rule count because it is not a baseline skill; the sibling leaves implement the
same family set. The scaffold contract becomes testable across the catalog, so
a tool can no longer silently return 34 times the block it promises. Core-rule
copying, missing router links, unnamed owners, dead file references and stale
ids become visible Tier B findings instead of review-only drift. Corpus growth
stays out of the ratcheted file and follows the split-over-ratchet pattern.

## What would end this

The scaffold block moves into the template catalog and no skill carries
`## Project Scaffolding`, or the meta family collapses into one skill without
leaves and the router-link rule loses its subject.

## Alternatives Considered

1. Make the rules Tier A blocking (rejected: they judge catalog structure,
   references and documentation, not runtime Astro defects, and the plan fixes
   all six at Tier B).
2. Detect only from `fileList` (rejected: core-rule lines, router links, owner
   names and scaffold headings need the skill text).
3. Detect only from text parsing (rejected: dead file references and stale skill
   ids need the listing, not prose alone).
4. Fix only Astro's scaffold order without a rule (rejected: the same block is
   the parser's contract for every skill; the catalog scan prevents the next
   unterminated block).
5. Grow `guardrail-corpus.mjs` with the six pairs (rejected: the file is
   ratcheted and new corpus families use their own fixture files).
