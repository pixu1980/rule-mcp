# rule-frontend-vue - plan

Status: `done`
Notes: Phase 5 verification green; node closed 18/18. Index row `#48`.

Area: frontend, framework leaf. Sibling plans: `rule-frontend-workers` (same
series), the other framework leaves, and `rule-frontend` (the area router).

## Scope decisions (owner)

Inherited from the platform, meta and workers interviews, 2026-10-21:

| Question            | Decision                                                                                                                               |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Scope of this pass  | **Plan only**                                                                                                                          |
| Identity            | Thin body plus served references: the Vue-specific patterns stay, the shared rules become pointers, the performance playbook moves out |
| Existing guardrails | **Extend, do not replace**: this skill already owns `vue-no-class-binding`, and the plan adds five rules around it                     |
| Aux files           | The 10 files under `checklists/`, `knowledge/`, `prompts/` and `templates/` move into `references/` and get served                     |
| Scaffold block      | Fixed here and in the six other affected skills, as one catalog-level item                                                             |
| Shared owners       | `rule-styleguide-*` own markup, CSS, a11y; `rule-frontend` owns the framework choice; `rule-platform-web` owns budgets                 |
| Rule set            | Six rules including the existing one, all Tier B (advisory)                                                                            |
| Detection           | Both: section and table parsing, plus injected `fileList`                                                                              |
| Fixtures            | Shared corpus pairs plus skill trees on disk                                                                                           |
| Flow                | Failing test first                                                                                                                     |
| Gates               | Skill suite, corpora, catalog clean, census, lint and typecheck, plus the scaffold check                                               |
| Commits             | One per phase                                                                                                                          |
| ADR                 | Two for the whole area: the frontend family shape, the rule design                                                                     |
| Done                | The scaffold block is terminated, the aux files are served, and the rules pass                                                         |

## Evidence base (measured 2026-10-21)

`skills/rule-frontend-vue/SKILL.md` is **508 lines**, with a `guardrails/` folder
that exports exactly one rule, and 10 auxiliary files under four folders.

| Folder        | Files | Lines | Destination   |
| ------------- | ----- | ----- | ------------- |
| `checklists/` | 2     | 90    | `references/` |
| `knowledge/`  | 1     | 245   | `references/` |
| `prompts/`    | 4     | 113   | `references/` |
| `templates/`  | 3     | 115   | `references/` |

### The scaffold block returns 315 lines

`src/core/scaffold/_parser.js` starts at `## Project Scaffolding` and stops at
`## Guardrails`. In this file `## Guardrails` is at line 183 and
`## Project Scaffolding` at line 194, so the end marker is searched after the
start, is never found, and the slice runs to the end of the file.

Measured across the catalog: **7 skills** have this shape, and the parser
returns between 231 and 466 lines for each:

| Skill                   | Lines returned |
| ----------------------- | -------------: |
| `rule-frontend-vue`     |            315 |
| `rule-frontend-react`   |            466 |
| `rule-frontend-angular` |            327 |
| `rule-frontend-svelte`  |            325 |
| `rule-frontend-solidjs` |            335 |
| `rule-meta-astro`       |            347 |

This is one parser-contract bug with seven victims, not seven mistakes. The
fix belongs in a shared phase, and the rule below is what keeps it fixed.

### Core Rules are copied

Seven lines restate rules the inherited sets already own. Two of them are
already enforced by inherited rules, verified by running the check engine:

```
scoped <style> in a .vue file -> FAIL: external-css (covered by rule-styleguide-css)
:class binding             -> FAIL: vue-no-class-binding, data-part-naming
```

So rule 6 ("no scoped `<style>` blocks") and the CSS rules are enforced
elsewhere; the copy adds no coverage, only a second place to edit.

### The auxiliary files are unserved

Same finding as `rule-platform-desktop` and `rule-frontend-workers`:
`src/resources/_read.js` serves `SKILL.md` and nothing else, and `readSkill()`
reads one file. 10 files, 563 lines, unreachable through the rule-mcp surface.

### Reach

| Door                        | State                     |
| --------------------------- | ------------------------- |
| `rule-frontend` area router | listed                    |
| `rule-mcp` dispatcher       | listed                    |
| Inbound links               | 9 links from other skills |

Reach is fine here: this leaf has doors. What it lacks is a consumer for its
companion files.

## Target shape

The body keeps: the SFC pattern with external CSS, the store-to-reactive
mapping, lists and conditionals, state management, the barrel pattern, the ten
Vue patterns, and the forms section. Around 250 lines.

`references/` receives the file tree, the CSS loading detail, the performance
playbook, and the four folders moved as-is.

## The six rules

| id                            | Rejects                                                           | Reads                       | Tier | Today                       |
| ----------------------------- | ----------------------------------------------------------------- | --------------------------- | ---- | --------------------------- |
| `vue-no-class-binding`        | `:class` or `v-bind:class`                                        | `code`                      | B    | existing, keep              |
| `vue-no-duplicate-core-rules` | A restatement of the markup and CSS rules                         | `code`                      | B    | **red**: seven lines        |
| `vue-scaffold-terminated`     | A `## Project Scaffolding` block the parser cannot close          | `code`                      | B    | **red**: 315 lines returned |
| `vue-aux-served`              | A companion file no surface reaches and the body does not declare | `context.fileList`          | B    | **red**: 10 files           |
| `vue-owner-named`             | A delegated section naming no owner                               | `code`                      | B    | partially red               |
| `vue-no-stale-skill-id`       | A `rule-mcp-...` id with no skill directory                       | `code` + `context.fileList` | B    | clean                       |

## Phase 0 - Decisions

- [x] ADR (area): the frontend family shape. One framework leaf per framework,
      each owning its component model and its patterns; shared markup, CSS and
      a11y rules stay in `rule-styleguide-*` (already covered by ADR 325; no new ADR).
- [x] ADR (area): the rule design, Tier B, dual detection, and the shared
      scaffold-termination item (already covered by ADR 326; exact `## Guardrails` terminator contract).

## Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/frontend-vue/`: `clean/`, `core-rules-restated/`,
      `unterminated-scaffold/`, `unserved-aux/`, `unnamed-owner/`, each with a
      one-line `README.md`.
- [x] Six `CORPUS` pairs bound to `rule-frontend-vue`, including the existing
      `vue-no-class-binding` pair if it is missing.
- [x] Suites written and watched to fail with "rule not found".

## Phase 2 - The rules

- [x] Add the five new rules beside `_vue-no-class-binding.js`.
- [x] `guardrails:` frontmatter gains the new ids, equal to the exports.
- [x] Green the Phase 1 suites.

## Phase 3 - Fix the scaffold contract, catalog-wide

- [x] Move `## Project Scaffolding` above `## Guardrails` in the seven affected
      skills, or give the scaffold block an explicit end marker the parser
      reads.
- [x] Assert in the suite that each extracted block is shorter than 60 lines
      and contains no See-also link.
- [x] This is one commit touching seven skills, and it is the item this plan
      shares with the astro, react, angular, svelte, solidjs and
      solidjs plans.

## Phase 4 - Split and serve

- [x] Move the file tree, CSS loading and performance sections into
      `references/`; move the four folders under `references/` too.
- [x] Consume the served-references surface planned in `rule-platform-desktop`;
      if it is dropped, declare the files in the body instead.
- [x] Core Rules collapse to one pointer line.

## Phase 5 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-frontend-vue/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] Scaffold extraction check across all seven affected skills.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                                              | Class       | Model                     | Why                            |
| ------------------------------------------------- | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions                               | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red)                    | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules                               | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Fix the scaffold contract, catalog-wide | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 4 - Split and serve                         | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 5 - Verification                            | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-frontend-vue/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
pnpm census && pnpm census:check
pnpm lint
```

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD), `rule-platform-desktop#3` (CONTRACT)

Feeds: `rule-frontend` (HARD)

Shared files: tests/fixtures/guardrail-corpus.mjs, tests/fixtures/census.json, docs/adr/ADR.md

## Open notes

- Phase 0 complete without a new ADR: ADR 325 fixes the frontend family shape
  (one leaf per framework, leaf owns its component model and patterns, shared
  markup/CSS/a11y stay in `rule-styleguide-*`), and ADR 326 fixes the Tier B
  dual-detection rule design plus the scaffold-termination contract. Vue
  differs on no area decision; the six-rule set applies ADR 325/326.
- Phase 5 complete: vue suite 12/12; corpus/routing/router-child 11/11
  (routing 79/101 and 98/101); scaffold extraction check across all seven
  affected skills clean (six pointer blocks <60; configuration template owner
  exempt); vue leaf 0 findings; catalog stale-skill-id 0, scaffold 0; census
  current, lint exit 0 and `node --check` ok; no `typecheck` script exists.
- Phase 4 complete: four auxiliary folders under `references/`; file tree, CSS
  loading and the whole performance section (workflow, ten patterns, decision
  matrix, supporting resources) moved to
  `references/{file-tree,css-loading,performance}.md`; Core Rules collapsed to
  one pointer (clears `vue-no-duplicate-core-rules` and `vue-owner-named`);
  body 251 lines (target ~250). Line map: Core Rules 10, File Tree 8, SFC
  pattern 45, mapping 20, CSS Loading 6, Lists/Conditionals 15, State 23,
  Barrel 9, Scaffolding 10, Guardrails 11, Performance pointer 7, Forms 60,
  See also 5. Vue rule scan 0 findings; resource count 203 for
  `rule://rule-frontend-vue/references`.
- Phase 3 complete (`95c31d4f`): all six pointer skills already had
  `## Project Scaffolding` above an exact `## Guardrails`; extracted blocks are
  angular 7, react 11, solidjs 9, svelte 7, vue 9, astro 9 lines — all under 60
  with no See-also link; `_scaffold-blocks.test.mjs` asserts that across the
  six and name the exemption. Owner decision: `rule-styleguide-configuration`
  (242 lines / 4404 chars template block at EOF, no Guardrails heading, read by
  scaffold guardrails) stays unchanged and exempt, nothing trimmed.
- Phase 2 complete: five new Tier B advisory rules beside
  `vue-no-class-binding` (`vue-no-duplicate-core-rules`,
  `vue-scaffold-terminated`, `vue-aux-served`, `vue-owner-named`,
  `vue-no-stale-skill-id`) with `_vue-source.js` helper, `index.js` and
  matching frontmatter; id check catalog-wide by design, owner check leaf
  scoped; corpus all six 1.00/1.00; no promotion step exists. Catalog scan
  before Phase 3/4: Vue leaf 2 findings (7 restated core rules, 1 unnamed
  delegating Core Rules section); catalog-wide: aux-served 12,
  no-duplicate-core-rules 13, vue-no-stale-skill-id 0, scaffold 0. Census 303
  rules in 57 dirs.
- Phase 1 complete: five fixture trees, `frontend-vue-corpus.mjs` with five
  new-rule pairs (ten entries; `vue-no-class-binding` already has its pair in
  `guardrail-corpus.mjs`, no duplicate added), and five red suites failing with
  `rule not found`.
- Path corrections: fixture trees live under
  `scripts/__tests__/fixtures/frontend-vue/`; shared pairs live in
  `frontend-vue-corpus.mjs` spread into the scores fixture, not the ratcheted
  `guardrail-corpus.mjs`; verification gates use `packages/mcp/core/...`.
  Re-measured state: body 508 lines, one existing guardrail
  (`vue-no-class-binding`), ten auxiliary files.
- This is the first leaf in the series that already owns a guardrail, so the
  plan extends a set instead of creating one. The existing rule is good: it
  targets a Vue-only mistake (`:class`), which is exactly what a framework leaf
  should own.
- The scaffold bug is worth more than the trim. A tool that promises a scaffold
  block and returns 315 lines teaches the reader to distrust the output, and
  the same bug affects the most-used framework skills in the catalog.
- `knowledge/vue-performance-playbook.md` (245 lines) is the same shape as the
  Astro playbook: a performance review methodology that no surface serves and
  that overlaps `rule-platform-web`'s budget ownership. It stays, as a served
  reference, because the budget table is not the methodology.
