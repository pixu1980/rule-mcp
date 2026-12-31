# rule-meta-next - plan

Status: `done`
Notes: Phase 4 complete: verification green; meta-next tree 0 findings on all six rules. Index row `#44`.

Area: meta, leaf. Sibling plans: `rule-meta-remix`, `rule-meta-nuxt`,
`rule-meta-astro` (same rule set) and `rule-meta` (the dispatcher).

## Scope decisions (owner)

Inherited from the platform interviews, 2026-10-21:

| Question           | Decision                                                                                                                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope of this pass | **Plan only**                                                                                                                                                                                                               |
| Identity           | Thin leaf that delegates: App Router, server components and caching stay, everything another skill owns becomes a pointer                                                                                                   |
| Shared owners      | `rule-frontend-react` owns the component model; `rule-styleguide-configuration` owns environment handling; `rule-platform-web` owns deployment, performance budgets and image policy; `rule-devops-testing` owns the runner |
| Reach              | Fixed here: the leaf links the dispatcher, the dispatcher lists the leaf                                                                                                                                                    |
| Rule set           | Six rules, all Tier B (advisory)                                                                                                                                                                                            |
| Detection          | Both: section and table parsing, plus injected `fileList`                                                                                                                                                                   |
| Fixtures           | Shared corpus pairs plus skill trees on disk                                                                                                                                                                                |
| Flow               | Failing test first                                                                                                                                                                                                          |
| Gates              | Skill suite, corpora, catalog clean, census, lint and typecheck                                                                                                                                                             |
| Commits            | One per phase                                                                                                                                                                                                               |
| ADR                | Two for the whole area: the meta family shape, the rule design                                                                                                                                                              |
| Done               | The leaf owns what it claims and the rules pass                                                                                                                                                                             |

## Evidence base (measured 2026-10-21)

`skills/rule-meta-next/SKILL.md` is **197 lines**, no `guardrails/`, no
`references/`, no auxiliary folders.

| Section                           | Lines | Owner today                                                                   |
| --------------------------------- | ----- | ----------------------------------------------------------------------------- |
| When to use                       | 4     | **keep**                                                                      |
| Core Rules                        | 3     | clean: a pointer at `rule-frontend-react` and `rule-styleguide`               |
| File Tree Convention (App Router) | ~32   | `rule-styleguide-file-tree`, with the `app/` conventions kept                 |
| App Router                        | ~10   | **keep**                                                                      |
| Server vs Client Components       | ~20   | **keep**: the decision this framework is built around                         |
| Data Fetching                     | ~17   | **keep**: caching and revalidation semantics                                  |
| API Routes                        | ~11   | **keep**                                                                      |
| Middleware                        | ~16   | **keep**                                                                      |
| Image Optimization                | ~16   | `rule-platform-web` owns the image and budget policy; keep the Next API       |
| Static Export                     | ~9    | **keep**                                                                      |
| Environment Variables             | ~7    | `rule-styleguide-configuration`; this leaf duplicates the `NEXT_PUBLIC_` rule |
| Deployment                        | ~8    | `rule-platform-web` and `rule-devops` own the targets                         |
| Quick Reference                   | ~20   | derived                                                                       |

### Reach

| Door                   | State                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------- |
| `rule-mcp` dispatcher  | listed                                                                                 |
| `rule-meta` dispatcher | the leaf does not link it, and `rule-meta` is itself missing from `rule-mcp`           |
| See also               | `rule-mcp`, `rule-frontend`, `rule-styleguide`: no meta router, no `rule-platform-web` |

### The duplication that matters

The environment section restates the `NEXT_PUBLIC_` prefix rule that
`rule-platform-web` already gives as one line among three frameworks
(`VITE_`, `NEXT_PUBLIC_`, `PUBLIC_`). Two places, one rule, and the meta leaf
is the one that should defer.

## Target shape

Keep App Router, server/client split, data fetching, API routes, middleware and
static export; cut the file tree, images, env and deployment to pointers; land
around 120 lines.

## The six rules

| id                             | Rejects                                                  | Reads                       | Tier | Today                        |
| ------------------------------ | -------------------------------------------------------- | --------------------------- | ---- | ---------------------------- |
| `meta-no-duplicate-core-rules` | A restatement of the markup and CSS rules                | `code`                      | B    | clean                        |
| `meta-router-linked`           | A meta leaf that does not link `rule-meta`               | `code`                      | B    | red: four leaves             |
| `meta-owner-named`             | A delegated section naming no owner                      | `code`                      | B    | red: env, images, deployment |
| `meta-no-stale-file-ref`       | A reference to a file that does not exist                | `code` + `context.fileList` | B    | clean                        |
| `meta-no-stale-skill-id`       | A `rule-mcp-...` id with no skill directory              | `code` + `context.fileList` | B    | clean                        |
| `meta-scaffold-terminated`     | A `## Project Scaffolding` block the parser cannot close | `code`                      | B    | n/a: no scaffold block       |

## Phase 0 - Decisions

- [x] ADR (area): the meta family shape, shared with the other three leaves (pointer ADR 320).
- [x] ADR (area): the rule design, Tier B, dual detection (pointer ADR 320).

## Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/meta-next/`: `clean/`, `core-rules-restated/`,
      `router-unlinked/`, `unnamed-owner/`, `stale-file-ref/`, each with a
      one-line `README.md`.
- [x] Six `CORPUS` pairs bound to `rule-meta-next`.
- [x] Suites written and watched to fail with "rule not found".

## Phase 2 - The rules

- [x] `skills/rule-meta-next/guardrails/`: six rule files plus `index.js`.
- [x] `guardrails: [...]` frontmatter, ids equal to the exports.
- [x] Green the Phase 1 suites.

## Phase 3 - Trim and wire

- [x] File Tree Convention: keep `app/`, link `rule-styleguide-file-tree`.
- [x] Images: keep the `next/image` API, link `rule-platform-web` for budgets.
- [x] Environment: one line naming `rule-styleguide-configuration`.
- [x] Deployment: one line plus `rule-platform-web`.
- [x] See also gains `rule-meta` and `rule-platform-web`.

## Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-meta-next/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] Catalog scan with the six rules.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 133 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `meta-client-directive`, `meta-cache-explicit`.

The fixtures-first, implementation, and verification phases above include these
rules. They remain planned until those phase checkboxes close.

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
node --import ./scripts/alias-hook.mjs --test skills/rule-meta-next/guardrails/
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

- Phase 0 complete: ADRs 318 and 319 already decide the meta family shape and
  the six Tier B dual-detection rules; ADR 320 is the pointer record for this
  leaf, noting its kept sections, its named owners, the absence of a scaffold
  block today, the absence of auxiliary files, and the fixture/corpus path
  correction. No area decision is duplicated.
- Phase 1 path correction: fixture trees live under
  `scripts/__tests__/fixtures/meta-next/` and the six corpus pairs live in
  `scripts/__tests__/fixtures/meta-next-corpus.mjs` (spread into the scores
  fixture), not in the plan's stale `tests/fixtures/...` paths or the ratcheted
  `guardrail-corpus.mjs` (ADR 320).
- Phase 2 complete: all six rules are Tier B advisory and registered in
  `guardrails/index.js` and the `SKILL.md` frontmatter; suites and corpus green
  (1.00/1.00 on all six); all Tier B so no promotion step. Catalog scan leaves
  `meta-owner-named` + `meta-router-linked` on meta-next, meta-nuxt and
  meta-remix; duplicate-core, stale-file-ref and scaffold-termination findings
  are 0.
- Phase 3 complete: the Next leaf keeps App Router, server/client split, data
  fetching/caching, API routes, middleware, static export and the `next/image`
  API; File Tree, Images, Environment and Deployment point at their owners;
  See also links rule-meta, rule-platform-web and the owner skills; body is 152
  lines; the six meta rules scan 0 findings on meta-next.
- Phase 4 complete: meta-next guardrail suite 14/14; corpus/routing/
  router-child 11/11; catalog scan leaves only meta-nuxt and meta-remix
  owner-named/router-linked; census, lint and `node --check` green; no
  `typecheck` script.
- The server/client split is the section a reader actually comes for, and it is
  also the one most likely to be copied into `rule-frontend-react`. It stays
  here because it is a property of this framework's compiler, not of React.
- Next and Nuxt answer the same questions with different defaults. The
  dispatcher in `rule-meta` is where the difference belongs; the leaves keep
  only their own answer.
