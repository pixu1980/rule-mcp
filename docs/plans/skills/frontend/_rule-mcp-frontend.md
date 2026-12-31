# rule-frontend - plan

Status: `done`
Notes: Phase 4 verification green; node closed 18/18 (11 rules; 133 routing prompts exact 111/133 83%, top 130/133 98%; six leaf prompts + rendering exact to rule-meta-nuxt; catalog 0 findings). Index row `#56`.

Area: frontend, router, planned last in the area (`DEPENDENCIES.md`). Sibling
plans: the six leaves (`workers`, `vue`, `svelte`, `solidjs`, `react`,
`angular`) and `rule-meta` (the dispatcher for the four
meta-framework rows this router also carries). The shared router rules and the
route-table generator come from `rule-process`.

## Scope decisions (owner)

Inherited from the platform and meta interviews, 2026-10-21:

| Question           | Decision                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Scope of this pass | **Plan only**                                                                                                    |
| Sibling plans      | Assume the seven leaves are executed; this plan describes the state after them                                   |
| Route table        | Waits for the census generator planned in `rule-process`; this router is one of the eleven                       |
| Cross-area rows    | A frontend router may **point** at the meta-framework dispatcher; it may not carry the four meta rows as its own |
| Tags               | The router keeps `frontend`, `ui`, `index`; the six framework subjects move to the leaves that own them          |
| Rule set           | The six router rules from `rule-process`, plus one this router needs: no cross-area rows                         |
| Detection          | Shared rule set, registered not copied                                                                           |
| Fixtures           | Shared corpus pairs plus router trees on disk                                                                    |
| Flow               | Failing test first                                                                                               |
| Gates              | Router coverage, corpora, catalog clean, census, lint and typecheck, plus a routing prompt per leaf              |
| Commits            | One per phase                                                                                                    |
| ADR                | Two: the frontend family shape (shared with the leaves), the rule design                                         |
| Done               | Coverage is complete and the rule set passes                                                                     |

## Evidence base (measured 2026-10-21)

`skills/rule-frontend/SKILL.md` is **116 lines**: frontmatter, a UI-framework
table, a cross-framework rules section, a cross-cutting table, a
meta-framework table, an "over-engineering" section, a Quick Selection of
eleven lines, and three See-also links.

| Fact                                       | State                                                                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Children after the template-engine removal | 6: angular, react, solidjs, svelte, vue, workers                                                                         |
| Table rows                                 | 10: the six UI frameworks, workers, and the four meta-frameworks                                                         |
| Missing child                              | none: `rule-frontend-template-engine` was removed, and `ROUTER_GAPS` is empty                                            |
| Dispatcher row                             | present                                                                                                                  |
| Tags                                       | frontend, ui, react, vue, angular, svelte, solidjs, astro, index                                                         |
| Tag overlap                                | each of `react`, `vue`, `angular`, `svelte`, `solidjs`, `astro` is claimed by exactly 2 skills: this router and its leaf |
| Guardrails                                 | none                                                                                                                     |

### Four rows that belong to another area

The router's tables carry `rule-meta-astro`, `rule-meta-next`, `rule-meta-nuxt` and
`rule-meta-remix` - four skills `rule-meta` owns and lists. Two dispatchers, the
same four rows, and only one of them regenerates. The Quick Selection repeats
them again (three lines).

That is why the rule below exists. The point is not that a reader should not
find Astro from here; it is that the row is maintained twice and drifts twice.

### The section worth keeping

"Rules that hold whichever framework you route to" states the zero-classes and
flex-first principles once, with the `/* grid: why */` marker and the
`css-flex-first` rule id, and points at `rule-styleguide-css` for the
conversions. That is the right place for a cross-framework rule: one statement,
one owner, one link. It also demonstrates what the leaves should have done
instead of copying six lines each.

### Reach

| Door                  | State                                                                                |
| --------------------- | ------------------------------------------------------------------------------------ |
| `rule-mcp` dispatcher | listed                                                                               |
| Inbound links         | the largest hub in the area: every frontend leaf, the ui skills, `rule-platform-web` |

## The eleven rules

| id                            | Rejects                                                       | Tier | Today                                      |
| ----------------------------- | ------------------------------------------------------------- | ---- | ------------------------------------------ |
| `router-dead-link`            | A relative link resolving to no `SKILL.md`                    | B    | clean                                      |
| `router-tool-name`            | A tool name the registry does not know                        | B    | clean                                      |
| `router-child-listed`         | A skill under the area with no row                            | B    | clean                                      |
| `router-quick-selection`      | A row the Quick Selection cannot reach                        | B    | **red**: the meta rows are reachable twice |
| `router-no-stale-name`        | A reference to a skill that no longer exists                  | B    | clean after ADR 144                        |
| `router-tag-single-owner`     | A subject tag claimed by the router and a leaf                | B    | **red**: six tags                          |
| `frontend-no-cross-area-rows` | A row for a skill another area owns                           | B    | **red**: four meta rows                    |
| `xss-sink-sanitized`          | An HTML sink assigned with no sanitization                    | B    | backlog, new                               |
| `fe-list-key`                 | A rendered list with no stable key                            | B    | backlog, new                               |
| `fe-effect-cleanup`           | An effect or subscription with no cleanup                     | B    | backlog, new                               |
| `ce-valid`                    | A custom element definition with an invalid name or lifecycle | B    | backlog, new                               |

## Phase 0 - Decisions

- [x] ADR 325 (with the cross-framework and Svelte `<style>` amendments)
      carries the frontend family shape: frameworks, cross-cutting concerns and
      the router role; meta-frameworks belong to `rule-meta`. No duplicate
      family ADR.
- [x] ADR 326 carries Tier B dual detection; ADR 350 records the
      router-specific decisions: eleven Tier B advisory rules (six shared
      router rules, `frontend-no-cross-area-rows`, four retained backlog rules
      `xss-sink-sanitized`, `fe-list-key`, `fe-effect-cleanup`, `ce-valid`),
      the `rule-meta` boundary, the six-tag overlap and the meta-row drift.

## Phase 1 - Fixtures first (red)

- [x] `scripts/__tests__/fixtures/frontend-router/`: `clean/`, `missing-child/`,
      `cross-area-rows/`, `tag-overlap/`, each with a one-line `README.md`.
- [x] Eleven `CORPUS` pairs in `scripts/__tests__/fixtures/frontend-router-corpus.mjs`
      bound to `rule-frontend` (not the ratcheted `guardrail-corpus.mjs`).
- [x] Suites under `skills/rule-frontend/guardrails/__tests__/` written and
      watched to fail with "rule not found".

## Phase 2 - The rules

- [x] Register the six shared router rules, `frontend-no-cross-area-rows` and
      the four backlog rules beside the new guardrails folder.
- [x] `guardrails: [...]` frontmatter lists all eleven, ids equal to the
      exports.
- [x] Green the Phase 1 suites.

## Phase 3 - Open the last door

- [x] A row for `rule-frontend-template-engine` and a Quick Selection line. Closed 2026-11-06: the skill was removed, so the row left with it.
- [x] Delete the `"rule-frontend"` entry from
      `scripts/data/router-gaps.data.mjs`: the area has no gaps after this.
- [x] Replace the four meta rows with one pointer line to `rule-meta`, and the
      three meta Quick Selection lines with one.
- [x] Tags reduced to `frontend`, `ui`, `index`.
- [x] Table regenerated by the census generator once it exists.

## Phase 4 - Verification

- [x] `_router-child-coverage`, `_corpus`, `_routing-corpus` suites.
- [x] One routing prompt per leaf: a request that names no skill reaches each
      of the six frontend leaves.
- [x] A prompt about rendering with no framework named reaches `rule-meta`, not
      this router.
- [x] Catalog scan with the eleven rules.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, no typecheck script
      (use `node --check`).

## Retained area guardrail backlog

ADR 132 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `xss-sink-sanitized`, `fe-list-key`, `fe-effect-cleanup`, `ce-valid`.

All four are implemented as extra Tier B advisory rules in Phase 2 alongside
the shared router rules (ADR 350); none is promoted.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Open the last door   | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_router-child-coverage.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test skills/rule-frontend/guardrails/__tests__/
pnpm census && pnpm census:check
pnpm lint
node --check on touched JS (no typecheck script)
```

## Dependency graph

The router closes after its leaves and after the shared router rules and the route-table generator are exported.

Depends on: `rule-frontend-angular` (HARD), `rule-frontend-react` (HARD), `rule-frontend-solidjs` (HARD), `rule-frontend-svelte` (HARD), `rule-frontend-vue` (HARD), `rule-frontend-workers` (HARD), `rule-process#2` (CONTRACT), `rule-process#3` (CONTRACT)

Feeds:,

Shared files: skills/rule/SKILL.md, scripts/data/router-gaps.data.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

## Phase 4 complete: `_router-child-coverage`/`_corpus`/

`_routing-corpus` green; added `scripts/__tests__/fixtures/frontend-routing-corpus.mjs`
with six prompts (angular, react, solidjs, svelte, vue, workers) plus the
rendering prompt "server side rendering with file based routing" pinned
exactly to `rule-meta-nuxt` (meta set, not the frontend router); routing now
exact 111/133 (83%) and top-or-alternative 130/133 (98%), floors hold;
catalog scan with all eleven rules 0 findings; census current, lint exit 0,
no `typecheck` script (`node --check` ok).

- Phase 3 complete: `scripts/data/router-gaps.data.mjs` `ROUTER_GAPS` is `{}`
  with no `rule-frontend` entry (verified, no edit); the four meta table rows
  became one pointer line to `rule-meta` and the four meta Quick Selection
  lines became one `rule-meta` line (clears both `frontend-no-cross-area-rows`
  and `router-quick-selection` meta findings; one prose pointer to
  `rule-meta-astro` remains outside tables); tags trimmed to `frontend`, `ui`,
  `index` (clears `router-tag-single-owner` on six framework tags); census
  current; live leaf and catalog scan now 0 findings for all eleven rules.
- Phase 2 complete: eleven Tier B rules in
  `skills/rule-frontend/guardrails/` (`router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`, `frontend-no-cross-area-rows`,
  `xss-sink-sanitized`, `fe-list-key`, `fe-effect-cleanup`, `ce-valid`) with
  `_frontend-source.js`, `_frontend-tag-single-owner.js`, `_router-quick-selection.js`
  and `index.js`; frontmatter lists all eleven ids equal to exports, no
  `inherits` line; corpus all eleven 1.00/1.00; all Tier B advisory, no
  promotion step. Catalog scan: live `rule-frontend` leaf flags exactly three
  expected reds — `router-quick-selection` 4 (meta Quick Selection lines
  reachable twice), `router-tag-single-owner` 6 (framework tags),
  `frontend-no-cross-area-rows` 4 (meta table rows); other skills 0 findings.
  Phase 3 pays all three down.
- Phase 1 complete: twelve fixture trees under
  `scripts/__tests__/fixtures/frontend-router/` (`clean` plus one tree per all
  eleven rules); `frontend-router-corpus.mjs` has eleven bad/good pairs bound
  to `rule-frontend`, spread into `_scores.fixture.mjs`; eleven red suites
  under the new `skills/rule-frontend/guardrails/__tests__/` failing
  "rule not found".
- Phase 0 tracks the four retained backlog ids (`xss-sink-sanitized`,
  `fe-list-key`, `fe-effect-cleanup`, `ce-valid`) as extra Tier B rules in
  ADR 350; the corpus path moves from the ratcheted
  `tests/fixtures/guardrail-corpus.mjs` to
  `scripts/__tests__/fixtures/frontend-router-corpus.mjs`.
- This router is in better shape than the platform one was: coverage is one row
  short, and the rest is tag hygiene and a boundary. It is also the only router
  that states a cross-framework rule with a rule id behind it, which is the
  pattern the leaves should have copied and did not.
- The meta rows are defensible as documentation and indefensible as
  maintenance. One pointer line to `rule-meta` keeps the reader's path and drops
  the second place to edit. If the owner prefers keeping the rows, the rule
  becomes advisory-by-hand instead of a check, and the drift returns.
- The area closes with this plan: after it, frontend has seven leaves and a
  router that lists all seven, and `ROUTER_GAPS` is empty for the area for the
  first time.
