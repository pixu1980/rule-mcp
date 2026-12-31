# rule-styleguide - best-practice implementation plan

Status: `done`
Notes: Phase 4 six shared Tier B router rules adopted (fixtures/corpus/suites/frontmatter, no promotion); router tags trimmed to single-owner set (11 overlaps cleared); docs/19 census regenerated; four local proposals superseded (ADR 355); node closed 19/19. Output convention: one plan per skill at `docs/plans/skills/<area>/<skill>.md`. Index: `docs/plans/skills/README.md`.

Area: styleguide. Order: reverse alphabetical, twenty-ninth skill (the area
router).

## Evidence base

Read in this session:

- `skills/rule-styleguide/SKILL.md`: 248 lines, of which 151 are a Project
  Scaffolding section that reproduces eight configuration files.
- `skills/`: 16 styleguide children plus this router.
- `packages/mcp/tools/ai/_rank-skills.js`: BM25 over section text, plus name affinity,
  tag affinity, a graph bonus, framework bias and two hard-coded domain boosts.
- `packages/mcp/core/guardrails/engine/_registry.js`: `SCAFFOLD_GUARDRAILS` apply when the
  skill is `rule-styleguide` and the mode is `scaffold`.
- `packages/mcp/core/scaffold/_parser.js`: the scaffold mode reads the section from this
  skill's text, so moving the templates is a code change, not a copy.

Public sources: nothing external applies; this is repository structure. Local
articles: rechecked at the owner's request, and the matches are incidental
(system design, MCP, prompting). Nothing is cited from there.

Problems found:

| Problem                            | Detail                                                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| the table missed three children    | 13 rows for 16 children: comments, english and file-tree were absent                                                     |
| the metadata pointed at ghosts     | the description routes "business validation" (moved to data, ADR 136) and a tag advertises "patterns" (deleted, ADR 138) |
| the scaffolding duplicated         | eight files, 61% of the file, copied from the configuration skill                                                        |
| shared guardrails were mislabeled  | 11 entries under "across all styleguides"; four are single-owner                                                         |
| the routing description was loose  | the ranker is BM25 plus name, tag and graph signals, not keyword matching                                                |
| the router contract was unenforced | the four `router-*` rules exist in two area plans and nowhere else                                                       |

## Decisions

| Question     | Decision                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------- |
| Table        | One row per child, with a test that fails when the filesystem disagrees                                             |
| Metadata     | Drop the ghost terms, name the three new areas                                                                      |
| Scaffolding  | Templates move to `rule-styleguide-configuration`; the parser reads there                                           |
| Shared rules | A rule-to-owner table, no copied descriptions                                                                       |
| Content      | Purpose, routing contract, owner map, load order, one See also                                                      |
| Routing text | Verified against the ranker, then written as a contract                                                             |
| Router rules | The six shared router rules, Tier B advisory and no promotion; the four proposed local ids are superseded (ADR 355) |
| Delivery     | Plan only                                                                                                           |

## Workstream A - The table and the children

The table becomes 16 rows. Three join:

| Skill                       | Covers                                                        | When to use                      |
| --------------------------- | ------------------------------------------------------------- | -------------------------------- |
| `rule-styleguide-comments`  | what a comment states, the three kinds that never ship, JSDoc | writing or reviewing a comment   |
| `rule-styleguide-english`   | American spelling, plain language, the accent allowlist       | writing prose a reader will see  |
| `rule-styleguide-file-tree` | the folder shape, barrels, scan and fix                       | creating or auditing a directory |

The `router-child-coverage` test compares the table's links with the directories
whose names begin with `rule-styleguide-`, so the next skill created in the area
fails the suite until it is listed.

## Workstream B - The metadata

The description drops "business validation" and names the three new areas; the
tag list drops `patterns` and gains `comments`, `english` and `file-tree`. A
router whose own description points at skills that moved teaches the ranker the
wrong association, which is worse than a dead link: it misroutes silently.

## Workstream C - The scaffolding move

The eight file templates move to `rule-styleguide-configuration`, which already
claims them. Three things follow:

1. `packages/mcp/core/scaffold/_parser.js` reads the section from the configuration skill.
   The tool name stays `rule_tool_styleguide mode=scaffold`, so the references in
   the frontend skills keep working.
2. `SCAFFOLD_GUARDRAILS` stay keyed to `rule-styleguide` and `mode: scaffold`
   until the parser change lands, then key to the configuration skill. The
   registry comment and the census must agree before the key moves.
3. The router keeps a three-line pointer to the owner instead of the 151 lines.

This is a structural change: an ADR records the source of truth move and the
registry key change, because a future reader will otherwise find two plausible
homes and pick the wrong one.

## Workstream D - The owner map

The 11 shared-looking rules become a table of rule id to owning skill. The owners
come from the loader's `ownedGuardrails`, not from reading the prose:

| Rule family            | Owner                                     |
| ---------------------- | ----------------------------------------- |
| CSS shape and comments | `rule-styleguide-css`                     |
| Markup semantics       | `rule-styleguide-html`                    |
| File and folder naming | `rule-styleguide-naming` and `-file-tree` |
| JSDoc                  | `rule-styleguide-comments`                |
| Accessibility tests    | `rule-styleguide-a11y`                    |

The table is generated from the loader in the test, so a rule that moves again
updates the map instead of leaving a sentence that was true in March.

## Workstream E - The routing contract

The section stops pretending to be a description of keyword matching. It says
what the ranker does, at the level a reader needs: section text scored with BM25,
the skill name and tags weighted on top, a graph bonus for related skills, a
framework bias, and two domain overrides for commits and scope challenges. The
detail lives in `_rank-skills.js`; the contract says what a prompt author can
rely on, not how the score is computed.

A short load-order table answers the second question a router exists for: which
skills to load together. CSS with a11y and baseline, html with a11y and i18n,
javascript with typescript and comments, naming with file-tree.

## Adopted router guardrails

Phase 4 adopts the six shared Tier B advisory router rules owned by
`rule-process` (ADR 355): `router-dead-link`, `router-tool-name`,
`router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
`router-tag-single-owner`. Fixtures live under
`scripts/__tests__/fixtures/styleguide-router/` and corpus pairs in
`scripts/__tests__/fixtures/styleguide-router-corpus.mjs`; no promotion step.

The four ids originally proposed here are superseded by the shared set:
`router-child-coverage` -> `router-child-listed`, `router-link-resolves` ->
`router-dead-link`, and `router-use-when` / `router-no-dup-rules` -> the shared
router contract. They are not implemented as separate ids and no rule is
promoted to Tier A.

## Verification

1. A test that the table has exactly one row per child directory.
2. A test that every link in the table and in See also resolves.
3. A test that the scaffold parser finds the templates in the new owner and that
   `mode=scaffold` still returns the same eight files.
4. A test that the owner map equals the loader's `ownedGuardrails` for the
   styleguide area.
5. A `good` and a `bad` fixture per `router-*` rule.
6. The existing content and link-integrity tests, plus `pnpm census`.

## Phases

## Dependency graph

The router closes after its leaves and after the shared router rules and the route-table generator are exported.

Depends on: `rule-styleguide-a11y` (HARD), `rule-styleguide-baseline` (HARD), `rule-styleguide-comments` (HARD), `rule-styleguide-configuration` (HARD), `rule-styleguide-css` (HARD), `rule-styleguide-file-tree` (HARD), `rule-styleguide-git` (HARD), `rule-styleguide-html` (HARD), `rule-styleguide-i18n` (HARD), `rule-styleguide-javascript` (HARD), `rule-styleguide-json` (HARD), `rule-styleguide-markdown` (HARD), `rule-styleguide-naming` (HARD), `rule-styleguide-typescript` (HARD), `rule-process#2` (CONTRACT), `rule-process#3` (CONTRACT)

Feeds:,

Shared files: skills/rule/SKILL.md, scripts/data/router-gaps.data.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions and scaffolding

- [x] Audit the skill, the table, the metadata, the parser and the ranker.
- [x] Recheck the local articles and record that nothing applies.
- [x] Interview the owner and record the decisions.
- [x] Create this plan and the index entry.

### Phase 1 - The table and the metadata

- [x] Add the three missing rows.
- [x] Rewrite the description and the tags.
- [x] Add the coverage test.

### Phase 2 - The scaffolding move

- [x] Move the templates to the configuration skill.
- [x] Point the parser at the new owner; keep the tool name.
- [x] Move the registry key with the parser, in one commit.
- [x] Write the ADR.

### Phase 3 - The owner map and the contract

- [x] Replace the shared list with the owner table, generated from the loader in
      the test.
- [x] Verify and rewrite the routing section.
- [x] Add the load-order table.
- [x] Clean See also.

### Phase 4 - The router rules

- [x] Adopt the six shared router rules in `rule-styleguide`: fixtures under
      `scripts/__tests__/fixtures/styleguide-router/`, six corpus pairs in
      `scripts/__tests__/fixtures/styleguide-router-corpus.mjs` and unit suites
      under `skills/rule-styleguide/guardrails/__tests__/`.
- [x] `guardrails:` frontmatter lists all six ids, equal to the exports; Tier B
      advisory, no promotion step.
- [x] Verify the shared rules across the catalog; the four proposed local ids
      stay superseded per ADR 355.
- [x] Regenerate `docs/19-guardrails.md` with `pnpm census`.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                                     | Class       | Model                   | Why                            |
| ---------------------------------------- | ----------- | ----------------------- | ------------------------------ |
| Phase 0 - Decisions and scaffolding      | `T1-plan`   | `gemini-4-argon` (high) | planning and prose that argues |
| Phase 1 - The table and the metadata     | `T7-author` | `qwen3.8-max`           | skill bodies and references    |
| Phase 2 - The scaffolding move           | `T5-bulk`   | `minimax-m3.1-flash`    | mechanical edits at scale      |
| Phase 3 - The owner map and the contract | `T7-author` | `qwen3.8-max`           | skill bodies and references    |
| Phase 4 - The router rules               | `T3-rules`  | `kimi-k2.7-code`        | small deterministic code       |

Plan default: `T7-author` - `qwen3.8-max`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/guardrails/__tests__/_accuracy.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_content.test.mjs
node --import ./scripts/alias-hook.mjs --test scripts/__tests__/docs/link-integrity.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/scaffold/__tests__/_parser.test.mjs
pnpm lint
pnpm census
pnpm test
```

## Open notes

- Phase 4 complete: `rule-styleguide` adopted the six shared Tier B advisory
  router rules (`router-dead-link`, `router-tool-name`, `router-child-listed`,
  `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`) with fixtures under
  `scripts/__tests__/fixtures/styleguide-router/`, six corpus pairs in
  `scripts/__tests__/fixtures/styleguide-router-corpus.mjs`, suites under
  `skills/rule-styleguide/guardrails/__tests__/`, `_styleguide-source.js`,
  `index.js` and frontmatter listing all six ids equal to exports; Tier B
  advisory, no promotion; four local proposal ids remain superseded per ADR 355. Tag scan flagged 11 leaf-owned overlap tags (`styleguide`, `html`,
  `css`, `javascript`, `a11y`, `i18n`, `naming`, `comments`, `file-tree`,
  `conventions`, `formatting`); router trimmed to the single-owner set
  (`index`, `best-practices`, `guidelines`, `standards`, `code-style`,
  `code-quality`), scan now 0; `docs/19-guardrails.md` regenerated via census.
- Phase 3 complete: `## Shared Guardrails` now carries the
  `<!-- census:begin:owner-map -->` block generated from the guardrail loader
  families by census (`_route-tables.mjs`), one row per owning styleguide leaf
  with every rule id; test asserts CSS/comments owners and idempotence; census
  current. `## How routing works` rewritten from
  `packages/mcp/tools/ai/_rank-skills.js` (BM25 + name/tag/graph/framework bias
  - git and scope overrides); `## Load order` table added; `## See also`
    trimmed to `rule-mcp`; skill body 99 lines; pre-commit hook stages
    `skills/rule-styleguide/SKILL.md`.
- Phase 2 complete (verified, no edits): templates live in
  `skills/rule-styleguide-configuration/SKILL.md` (`## Project Scaffolding`);
  `packages/mcp/core/scaffold/_parser.js` reads the passed skill body and
  `_skill-modes.js`/`_skill-tool.js` expose `mode=scaffold` only for
  `rule-styleguide-configuration`; `packages/mcp/core/guardrails/engine/_registry.js`
  keys `SCAFFOLD_GUARDRAILS` to `rule-styleguide-configuration` in scaffold
  mode; ADR 298 records the whole move; parser suite passes. No ADR amendment
  needed.
- Phase 1 complete: table already carried all 14 live children (no missing
  rows; `comments`/`file-tree` present, `english` retired), verified and ticked
  with note; description drops business validation and names file-tree and
  comments; tags drop `patterns`, add `comments` and `file-tree` (no english
  leaf/tag); coverage is already enforced by
  `packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs` (global
  area test passes), so no new test file was needed; `skills/rule-styleguide`
  has no `guardrails/` folder and therefore no local styleguide rules to rerun
  yet (adoption is Phase 4).
- Phase 0 re-measure (2026-12-26) corrected stale evidence:
  - Children: 14 `rule-styleguide-*` directories exist (no
    `rule-styleguide-english`; it was retired). The table already carries 14
    rows and links all 14 children (including a11y and i18n); the plan's "16
    children", "13 rows" and "three missing rows (comments, english,
    file-tree)" are stale — comments and file-tree are already rows and no row
    is missing.
  - Metadata: the description still mentions business validation; tags still
    carry `patterns` and do not carry `comments`/`file-tree` (no `english`
    leaf exists). Phase 1 metadata cleanup is still needed, minus english.
  - Scaffolding move: already landed under ADR 298. `rule-styleguide/SKILL.md`
    is 94 lines with no `## Project Scaffolding`; the block is in
    `rule-styleguide-configuration/SKILL.md`; `packages/mcp/core/scaffold/_parser.js`
    reads the passed skill body; `packages/mcp/core/guardrails/engine/_registry.js`
    keys `SCAFFOLD_GUARDRAILS` to `rule-styleguide-configuration` in scaffold
    mode; `rule_tool_styleguide_configuration mode=scaffold` owns it. The Phase
    2 boxes were already satisfied and ticked with that note.
  - Owner map/routing: `## Shared Guardrails` still listed 10 bullets (not an
    owner table); `## How routing works` still said keyword matching with no
    load-order table; See also had three links; Phase 3 fixed all three.
  - Router guardrails: no `skills/rule-styleguide/guardrails/` folder exists;
    Phase 4 adopts the six shared rules per ADR 355.
  - `ROUTER_GAPS` is `{}` with no styleguide entry; the 14 existing rows
    satisfy `_router-child-coverage` today.
  - Paths corrected to `packages/mcp/...`, `scripts/__tests__/...`,
    `scripts/__tests__/fixtures/styleguide-router/`,
    `styleguide-router-corpus.mjs`, and `docs/19-guardrails.md` (old `docs/15`
    and `src/core`/`tests/fixtures` paths are stale).
- The four original `router-*` proposals are superseded by the shared router
  rules (ADR 355); the six shared ids are Tier B advisory with no promotion.
- The table is hand-maintained; no generator exists, so the test is the guard,
  not a build step.
- The scaffold move touches code, not only prose: its ADR is ADR 298 and the
  move already landed; Phase 2 verified and ticked it.
- Local articles were rechecked; nothing applies.
