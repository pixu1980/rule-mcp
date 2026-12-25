# 311: Auth guardrails are Tier B advisory with section, table and fileList detection

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: platform, auth, guardrails, corpus, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The auth plan adds six checks that keep the strategy/lifecycle boundary and the
skill trim honest: a skill no area router lists, JWT/CSRF/cookie rules restated
outside the owner decided in ADR 310, a delegated section with no owner, a
stale skill id, a year in prose with no source nearby, and the archetype matrix
copied into a reference or a second table. The repository already checks
guardrails through a file-local interface with an optional injected `fileList`;
some rules skip when that list is absent. The plan asks for six rules, all
advisory, with section/table parsing plus fileList detection.

## Decision

`rule-platform-auth` owns six guardrails, all Tier B advisory:

| id                                 | Rejects                                                           | Reads                       |
| ---------------------------------- | ----------------------------------------------------------------- | --------------------------- |
| `auth-reachable`                   | a skill that no area router table lists                           | `code` + `context.fileList` |
| `auth-no-duplicate-security-rules` | JWT, CSRF or cookie-flag rules restated outside the ADR 310 owner | `code`                      |
| `auth-owner-named`                 | a delegated section naming no owner                               | `code`                      |
| `auth-no-stale-skill-id`           | a `rule-mcp-...` id with no skill directory                       | `code` + `context.fileList` |
| `auth-dated-claims`                | a year in the text with no source named nearby                    | `code`                      |
| `auth-matrix-single-source`        | the archetype matrix restated in a reference or a second table    | `code` (tables)             |

Detection is dual. Section and table parsing reads the skill text and compares
owner pointers, year claims, the archetype matrix and router rows; the injected
`fileList` checks whether a named skill directory or a reachable skill exists.
When no `fileList` is injected, the fileList-dependent rules skip and the text
and table rules still run. The rules are deterministic and per-file: none needs
a TypeScript program, a live runtime or network access. `auth-dated-claims` also
reads the `reviewed:` frontmatter date once Phase 2 adds the parser key, metadata
exposure and census field.

All six rules are Tier B advisory and stay advisory; they report findings without
blocking a check and are never promoted to Tier A. Each rule gets a unit test, a
failing fixture first, and shared corpus pairs. Corpus pairs live in a dedicated
`platform-auth-corpus.mjs` fixture spread into the scores fixture rather than
growing the ratcheted `guardrail-corpus.mjs`; structural fixtures and skill trees
live on disk under `scripts/__tests__/fixtures/platform-auth/` (the plan's
`tests/fixtures/...` paths are stale). The guardrails are registered in
`skills/rule-platform-auth/guardrails/index.js` and its `SKILL.md` frontmatter
with ids equal to the exports.

`auth-reachable` is a catalog-wide rule that wears a skill-local id: it ships
here first and the router plans inherit it rather than reimplementing it.

## Consequences

The auth skill adds six owned guardrails and does not change the baseline rule
count because it is not a baseline skill. Opening the doors and trimming the
body can be verified in the catalog instead of by review only. A missing router
row, a duplicated security rule, an unsourced year or a copied matrix becomes a
visible Tier B finding; it never blocks unrelated work. Corpus growth stays out
of the ratcheted file and follows the existing split-over-ratchet pattern.

## What would end this

The references resource is dropped and the matrix moves back into the body, or
`auth-reachable` moves to a shared router rule owned by the central dispatcher.

## Alternatives Considered

1. Make the rules Tier A blocking (rejected: they judge catalog structure and
   documentation claims, not runtime auth defects, and the plan fixes all six
   at Tier B).
2. Detect only from `fileList` (rejected: duplicate rules, unsourced years and
   matrix restatements need the skill text, and text-only invocations still
   have to report them).
3. Detect only from text parsing (rejected: reachability and stale ids need the
   skill listing, not prose alone).
4. Grow `guardrail-corpus.mjs` with the six pairs (rejected: the file is
   ratcheted and new corpus families use their own fixture files).
