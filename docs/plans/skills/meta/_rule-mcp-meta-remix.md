# rule-meta-remix - plan

Status: `done`
Notes: Phase 4 verification green; meta-remix tree 0 findings and all four meta leaves clean. Index row `#42`.

Area: meta, leaf. Sibling plans: `rule-meta-nuxt`, `rule-meta-next`,
`rule-meta-astro` (same rule set) and `rule-meta` (the dispatcher, planned last).

## Scope decisions (owner)

Inherited from the platform interviews, 2026-10-21:

| Question           | Decision                                                                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope of this pass | **Plan only**                                                                                                                                                                         |
| Identity           | Thin leaf that delegates: the framework patterns stay, everything another skill owns becomes a pointer                                                                                |
| Shared owners      | `rule-styleguide-*` own markup, CSS and a11y; `rule-frontend-react` owns the component model; `rule-platform-web` owns deployment targets; `rule-devops-testing` owns the test runner |
| Reach              | Fixed here: the leaf links the dispatcher, the dispatcher lists the leaf                                                                                                              |
| Rule set           | Six rules, all Tier B (advisory)                                                                                                                                                      |
| Detection          | Both: section and table parsing, plus injected `fileList`                                                                                                                             |
| Fixtures           | Shared corpus pairs plus skill trees on disk                                                                                                                                          |
| Flow               | Failing test first                                                                                                                                                                    |
| Gates              | Skill suite, corpora, catalog clean, census, lint and typecheck                                                                                                                       |
| Commits            | One per phase                                                                                                                                                                         |
| ADR                | Two for the whole area: the meta family shape, the rule design                                                                                                                        |
| Done               | The leaf owns what it claims and the rules pass                                                                                                                                       |

## Evidence base (measured 2026-10-21)

`skills/rule-meta-remix/SKILL.md` is **220 lines**, no `guardrails/`, no
`references/`, no auxiliary folders.

| Section                     | Lines | Owner today                                                                                       |
| --------------------------- | ----- | ------------------------------------------------------------------------------------------------- |
| When to use                 | 4     | **keep**                                                                                          |
| Core Rules                  | 4     | clean: it already points at `rule-frontend-react` and `rule-styleguide` instead of restating them |
| File Tree Convention        | ~22   | `rule-styleguide-file-tree`, with Remix's own `app/routes` shape kept                             |
| Loaders, Actions            | ~50   | **keep**: this is what the framework is                                                           |
| Progressive Enhancement     | ~19   | **keep**: it is the reason to choose Remix                                                        |
| Nested Routes with Layouts  | ~19   | **keep**                                                                                          |
| Sessions and Cookies        | ~24   | `rule-backend-security` owns session semantics; keep only the Remix API                           |
| Resource Routes, Middleware | ~13   | **keep**                                                                                          |
| Deployment                  | ~10   | `rule-platform-web` and `rule-devops` own the targets                                             |
| Quick Reference             | ~17   | derived                                                                                           |

The skill is already better behaved than most: its Core Rules are a pointer,
which is the pattern the other three meta skills should copy (Astro does not).

### Reach

| Door                   | State                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------- |
| `rule-mcp` dispatcher  | listed                                                                                 |
| `rule-meta` dispatcher | the leaf does not link it, and `rule-meta` is itself missing from `rule-mcp`           |
| See also               | `rule-mcp`, `rule-frontend`, `rule-styleguide`: no meta router, no `rule-platform-web` |

## Target shape

Keep the framework patterns, cut the rest to a pointer, land around 130 lines.
The See-also block gains the meta dispatcher and the deployment owner.

## The six rules

| id                             | Rejects                                                                      | Reads                       | Tier | Today                     |
| ------------------------------ | ---------------------------------------------------------------------------- | --------------------------- | ---- | ------------------------- |
| `meta-no-duplicate-core-rules` | A restatement of the markup and CSS rules                                    | `code`                      | B    | clean                     |
| `meta-router-linked`           | A meta leaf that does not link `rule-meta`                                   | `code`                      | B    | red: four leaves          |
| `meta-owner-named`             | A delegated section naming no owner                                          | `code`                      | B    | red: deployment, sessions |
| `meta-no-stale-file-ref`       | A reference to a file that does not exist (`rule-styleguide -> comments.md`) | `code` + `context.fileList` | B    | clean here                |
| `meta-no-stale-skill-id`       | A `rule-mcp-...` id with no skill directory                                  | `code` + `context.fileList` | B    | clean                     |
| `meta-scaffold-terminated`     | A `## Project Scaffolding` block the parser cannot close                     | `code`                      | B    | n/a: no scaffold block    |

## Phase 0 - Decisions

- [x] ADR (area): the meta family shape. Rendering, routing and data loading
      belong to the meta skills; the component model belongs to the framework
      skills; deployment belongs to `rule-platform-web` (pointer ADR 322).
- [x] ADR (area): the rule design, Tier B, dual detection (pointer ADR 322).

## Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/meta-remix/`: `clean/`, `core-rules-restated/`,
      `router-unlinked/`, `unnamed-owner/`, `stale-file-ref/`, each with a
      one-line `README.md`.
- [x] Six `CORPUS` pairs bound to `rule-meta-remix`.
- [x] Suites written and watched to fail with "rule not found".

## Phase 2 - The rules

- [x] `skills/rule-meta-remix/guardrails/`: six rule files plus `index.js`.
- [x] `guardrails: [...]` frontmatter, ids equal to the exports.
- [x] Green the Phase 1 suites.

## Phase 3 - Trim and wire

- [x] File Tree Convention: keep the `app/routes` shape, link
      `rule-styleguide-file-tree` for the rules.
- [x] Sessions: keep the Remix API, link `rule-backend-security` for the
      semantics.
- [x] Deployment: one line plus the link to `rule-platform-web`.
- [x] See also gains `rule-meta` and `rule-platform-web`.
- [x] Quick Reference trimmed to what the body still owns.

## Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-meta-remix/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] Catalog scan with the six rules.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Trim and wire        | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-meta-remix/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
pnpm census && pnpm census:check
pnpm lint
```

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-meta` (HARD)

Shared files: tests/fixtures/guardrail-corpus.mjs, tests/fixtures/census.json, docs/adr/ADR.md

## Open notes

- Phase 0 complete: ADRs 318 and 319 already decide the family shape and the
  six Tier B dual-detection rules; ADR 322 is the pointer record for this leaf,
  naming kept sections (loaders/actions, progressive enhancement, nested routes,
  resource routes/middleware, Remix session API), owners, absence of a scaffold
  block and of auxiliary folders, and the path correction. No area decision is
  duplicated.
- Phase 1 path correction: fixture trees live under
  `scripts/__tests__/fixtures/meta-remix/` and the six corpus pairs live in
  `scripts/__tests__/fixtures/meta-remix-corpus.mjs` (spread into the scores
  fixture), not in the plan's stale `tests/fixtures/...` paths or the ratcheted
  `guardrail-corpus.mjs` (ADR 322).
- Phase 2 complete: six family rules copied into `skills/rule-meta-remix/guardrails/`
  with `index.js` and matching frontmatter; suite 19/19, each rule at 1.00
  precision/recall over 4 bad / 4 good pairs. All Tier B advisory, so no
  promotion step exists. Catalog scan before trim: meta-remix still has
  `meta-owner-named` and `meta-router-linked` (Phase 3 fixes); the other three
  meta leaves are clean.
- Phase 3 complete: File Tree Convention keeps the `app/routes` shape and links
  `rule-styleguide-file-tree`; Sessions keeps the Remix API and links
  `rule-backend-security`; Deployment is one line naming `rule-platform-web`
  and `rule-devops`; See also adds `rule-meta` and the owners; Quick Reference
  lists only what the body owns; body 212 lines. Catalog scan: meta-remix 0
  findings; all four meta leaves clean.
- Phase 4 complete: meta-remix suite 14/14; corpus/routing/router-child
  11/11 (routing 79/101 and 98/101); catalog scan 0 findings across all four
  meta leaves and the whole catalog; census current, lint exit 0 and
  `node --check` ok; no `typecheck` script exists.
- This is the least broken leaf in the meta area and the smallest edit of the
  five plans. Its value is as the model the other three copy: the Core Rules
  pointer is the pattern Astro, Nuxt and Next should end up with.
- Progressive enhancement is the one thing no other skill in the catalog can
  own. It stays even if the leaf gets shorter.
