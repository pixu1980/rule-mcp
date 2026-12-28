# rule-meta - plan

Status: `done`
Notes: Phase 4 verification green; node closed 16/16 (11 rules; 138 routing prompts exact 116/138 84%, top 135/138 98%; four leaf prompts + rendering prompt exact to rule-meta area; catalog 0 findings; no inherits change). Index row `#46`.

Area: meta, dispatcher, planned last in the area (`DEPENDENCIES.md`). Sibling
plans: `rule-meta-remix`, `rule-meta-nuxt`, `rule-meta-next`, `rule-meta-astro`.
The shared router rules and the route-table generator come from `rule-process`;
the same two were adopted by `rule-platform`.

## Scope decisions (owner)

Inherited from the platform interviews, 2026-10-21:

| Question           | Decision                                                                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope of this pass | **Plan only**                                                                                                                                 |
| Sibling plans      | Assume the four leaves are executed; this plan describes the state after them                                                                 |
| Route table        | Waits for the census generator planned in `rule-process`; no hand-written table survives it                                                   |
| Reach              | The dispatcher row for `rule-meta` is added here: the family is listed but its door is not                                                    |
| Rule set           | The six router rules from `rule-process`, plus `router-no-unsupported-platform`                                                               |
| Tags               | The dispatcher keeps `meta`, `meta-framework`, `dispatcher`; the framework subjects (`ssr`, `ssg`, `islands`, `routing`) belong to the leaves |
| Detection          | Shared rule set, registered not copied                                                                                                        |
| Fixtures           | Shared corpus pairs plus router trees on disk                                                                                                 |
| Flow               | Failing test first                                                                                                                            |
| Gates              | Router coverage, corpora, catalog clean, census, lint and typecheck, plus a routing prompt per leaf                                           |
| Commits            | One per phase                                                                                                                                 |
| ADR                | Two for the whole area: the meta family shape, the rule design                                                                                |
| Done               | Full coverage and green rules                                                                                                                 |

## Evidence base (measured 2026-10-21)

`skills/rule-meta/SKILL.md` is **80 lines**: frontmatter, an opening framing
paragraph, the four-row set table, a five-step dispatch contract, a "choosing
between them" section, an MCP tools table, and four See-also links.

| Fact                      | State                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Children                  | 4, and the table lists all 4: no entry in `ROUTER_GAPS`                                                                         |
| `rule-mcp` dispatcher row | **missing**: `rule-meta/SKILL.md` appears zero times, while its four children are listed                                        |
| Dispatcher routing tree   | line 46 already says "meta-framework -> `rule-meta-*` + base framework skill", so the family is known and the door is not built |
| Tags                      | meta, meta-framework, dispatcher, ssr, ssg, islands, routing                                                                    |
| Tag overlap               | `ssr`, `ssg`, `islands`, `routing` are the leaves' subjects; the same problem `rule-platform` and `rule-mcp-method` had         |
| Guardrails                | none                                                                                                                            |
| See also                  | `rule-mcp`, `rule-frontend`, `rule-platform-web`, `rule-styleguide`: already correct                                            |

This is the best-behaved router in the catalog: complete coverage, a real
dispatch contract, and a See-also block that names the right owners. Its
problem is the door above it and the tags it shares with its children.

### The dispatch contract is the part worth protecting

Five numbered steps: name the framework and stop; otherwise route on the
concept (islands, server actions, Nitro, loaders); add the base framework
skill; add `rule-styleguide` for anything that renders; add the deployment
skill. That is a routing policy expressed as prose, and nothing checks it. The
routing corpus in Phase 4 is the closest thing to a test.

## The eleven rules

| id                               | Rejects                                                         | Tier | Today                                           |
| -------------------------------- | --------------------------------------------------------------- | ---- | ----------------------------------------------- |
| `router-dead-link`               | A relative link resolving to no `SKILL.md`                      | B    | clean                                           |
| `router-tool-name`               | A tool name the registry does not know                          | B    | clean: all five `rule_tool_meta*` names resolve |
| `router-child-listed`            | A skill under the area with no row                              | B    | clean                                           |
| `router-quick-selection`         | A row the dispatch contract cannot reach                        | B    | clean                                           |
| `router-no-stale-name`           | A reference to a skill that no longer exists                    | B    | clean                                           |
| `router-tag-single-owner`        | A subject tag claimed by the dispatcher and a leaf              | B    | **red**: four tags                              |
| `router-no-unsupported-platform` | A framework named in the table or tags with no skill serving it | B    | clean: all four exist                           |
| `meta-public-env-secret`         | A secret exposed through a public env variable prefix           | B    | backlog, new                                    |
| `meta-server-data-leak`          | Unfiltered server data serialized to the client                 | B    | backlog, new                                    |
| `hydration-safe`                 | Browser-only globals used during render without a guard         | B    | backlog, new                                    |
| `meta-route-validation`          | Dynamic route params used without validation                    | B    | backlog, new                                    |

## Phase 0 - Decisions

- [x] ADR 318 (leaf applications at ADRs 320-322) carries the meta family
      shape: rendering, routing and data loading belong to the leaves, the
      component model to the framework skills, the choice to this dispatcher;
      no duplicate family ADR.
- [x] ADR 319 carries Tier B dual detection; ADR 351 records the
      router-specific decisions: eleven Tier B advisory rules (six shared
      router rules, `router-no-unsupported-platform`, four retained backlog
      rules `meta-public-env-secret`, `meta-server-data-leak`,
      `hydration-safe`, `meta-route-validation`), the four-tag overlap and the
      missing `rule-mcp` dispatcher row.

## Phase 1 - Fixtures first (red)

- [x] `scripts/__tests__/fixtures/meta-router/`: `clean/`, `missing-child/`,
      `unsupported-framework/`, `tag-overlap/`, each with a one-line `README.md`.
- [x] Eleven `CORPUS` pairs in `scripts/__tests__/fixtures/meta-router-corpus.mjs`
      bound to `rule-meta` (not the ratcheted `guardrail-corpus.mjs`).
- [x] Suites under `skills/rule-meta/guardrails/__tests__/` written and watched
      to fail with "rule not found".

## Phase 2 - The rules

- [x] Register the six shared router rules, `router-no-unsupported-platform`
      and the four backlog rules.
- [x] `guardrails: [...]` frontmatter lists all eleven, ids equal to the
      exports.
- [x] Green the Phase 1 suites.

## Phase 3 - Build the door

- [x] `rule-mcp` dispatcher: a row for `rule-meta` in the table, and the routing
      tree line keeps pointing at the family.
- [x] Tags reduced to `meta`, `meta-framework`, `dispatcher`; the four subject
      tags move to the leaves if they are not already there.
- [x] Table regenerated by the census generator, four rows, no hand edit.

## Phase 4 - Verification

- [x] `_router-child-coverage`, `_corpus`, `_routing-corpus` suites.
- [x] One prompt per leaf: Astro islands, Next server components, Nuxt Nitro,
      Remix loaders each reach their leaf from a request that does not name it.
- [x] A prompt that names no framework and asks about rendering reaches
      `rule-meta`.
- [x] Catalog scan with the eleven rules.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, no typecheck script
      (use `node --check`).

## Retained area guardrail backlog

ADR 133 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `meta-public-env-secret`, `meta-server-data-leak`, `hydration-safe`, `meta-route-validation`.

All four are implemented as extra Tier B advisory rules in Phase 2 alongside
the shared router rules (ADR 351); none is promoted.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Build the door       | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test skills/rule-meta/guardrails/__tests__/
pnpm census && pnpm census:check
pnpm lint
node --check on touched JS (no typecheck script)
```

## Dependency graph

The router closes after its leaves and after the shared router rules and the route-table generator are exported.

Depends on: `rule-meta-astro` (HARD), `rule-meta-next` (HARD), `rule-meta-nuxt` (HARD), `rule-meta-remix` (HARD), `rule-process#2` (CONTRACT), `rule-process#3` (CONTRACT)

Feeds:,

Shared files: skills/rule/SKILL.md, scripts/data/router-gaps.data.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

## Open notes

- Phase 4 complete: `_router-child-coverage`/`_corpus`/`_routing-corpus`
  green; added `scripts/__tests__/fixtures/meta-routing-corpus.mjs` with four
  leaf prompts (astro islands, next server components, nuxt nitro, remix
  loaders) plus "rendering with no framework named file based routing" pinned
  exactly to `rule-meta-nuxt` (meta family, not frontend router; hub
  `rule-meta` is excluded from `rule_tool` candidates); routing now exact
  116/138 (84%) and top-or-alternative 135/138 (98%), floors hold; catalog
  scan with all eleven rules 0 findings; census current, lint exit 0, no
  `typecheck` script (`node --check` ok).
- Phase 3 complete: `rule-mcp` dispatcher row for `rule-meta` added to the
  `skills/rule/SKILL.md` See also list (the dispatcher skill has no table; the
  family routing tree line stays in `skills/rule-meta/SKILL.md` dispatch
  contract); router tags trimmed to `meta`, `meta-framework`, `dispatcher`
  (clears `router-tag-single-owner` on 4). Subject tags moved where the leaf
  body documents them: `islands` -> `rule-meta-astro`; `ssr`, `ssg`, `routing`
  -> `rule-meta-next`; `ssr`, `ssg`, `routing` -> `rule-meta-nuxt`; `ssr`,
  `routing` -> `rule-meta-remix`. Left out: `ssr`/`ssg`/`routing` for Astro
  (body mentions none) and `ssg` for Remix (body mentions none). Live leaf and
  catalog scan now 0 findings; census current.
- Phase 2 complete: eleven Tier B rules in
  `skills/rule-meta/guardrails/` (`router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`, `router-no-unsupported-platform`,
  `meta-public-env-secret`, `meta-server-data-leak`, `hydration-safe`,
  `meta-route-validation`) with `_meta-source.js` and `index.js`; frontmatter
  lists all eleven ids equal to exports, no `inherits` line; corpus all eleven
  1.00/1.00; all Tier B advisory, no promotion step. Catalog scan: live
  `rule-meta` leaf flags exactly `router-tag-single-owner` 4 findings (`ssr`,
  `ssg`, `islands`, `routing`); other skills 0 findings. Phase 3 trims tags to
  `meta`, `meta-framework`, `dispatcher` and adds the missing dispatcher row.
- Phase 1 complete: twelve fixture trees under
  `scripts/__tests__/fixtures/meta-router/` (`clean` plus one tree per all
  eleven rules); `meta-router-corpus.mjs` has eleven bad/good pairs bound to
  `rule-meta`, spread into `_scores.fixture.mjs`; eleven red suites under the
  new `skills/rule-meta/guardrails/__tests__/` failing "rule not found".
- Phase 0 tracks the four retained backlog ids (`meta-public-env-secret`,
  `meta-server-data-leak`, `hydration-safe`, `meta-route-validation`) as extra
  Tier B rules in ADR 351; corpus path moves to
  `scripts/__tests__/fixtures/meta-router-corpus.mjs` off the ratcheted
  `guardrail-corpus.mjs`. Note: the meta family shape is ADR 318 (not ADR 144,
  which records the retired frontend leaves); the leaf applications are ADRs
  320-322.
- This plan waits on the generator (`rule-process` Phase 3) and the shared rule
  set (`rule-process` Phase 2). Both were also awaited by `rule-platform`, so the
  two router plans can be executed in one pass once the generator exists.
- The tag pruning is a routing change: `islands` is the word that finds Astro.
  The routing corpus in Phase 4 decides; if a leaf loses its own prompt, the tag
  returns to the leaf and never to the dispatcher.
- `router-no-unsupported-platform` is clean here and was red for
  `rule-platform`, which is the point of a shared rule: the same check catches
  different mistakes in different areas.
