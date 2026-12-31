# rule-frontend-svelte - plan

Status: `done`
Notes: Phase 5 verification green; node closed 19/19. Index row `#51`.

Area: frontend, framework leaf. Sibling plans: `rule-frontend-vue` (same shape,
same series), `rule-frontend-workers`, the remaining framework leaves, and
`rule-frontend` (the area router).

## Scope decisions (owner)

Inherited from the platform, meta and workers interviews, 2026-10-21:

| Question            | Decision                                                                                                               |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Scope of this pass  | **Plan only**                                                                                                          |
| Identity            | Thin body plus served references: the Svelte 5 patterns stay, the shared rules become pointers, the playbook moves out |
| Existing guardrails | **Extend, do not replace**: the skill owns `svelte-no-class-directive`, the plan adds five rules around it             |
| Aux files           | The 10 files under `checklists/`, `knowledge/`, `prompts/` and `templates/` move into `references/` and get served     |
| Scaffold block      | Fixed here and in the six other affected skills, one catalog-level item                                                |
| Shared owners       | `rule-styleguide-*` own markup, CSS, a11y; `rule-platform-web` owns budgets; `rule-frontend` owns the framework choice |
| Rule set            | Six rules including the existing one, all Tier B (advisory)                                                            |
| Detection           | Both: section and table parsing, plus injected `fileList`                                                              |
| Fixtures            | Shared corpus pairs plus skill trees on disk                                                                           |
| Flow                | Failing test first                                                                                                     |
| Gates               | Skill suite, corpora, catalog clean, census, lint and typecheck, plus the scaffold check                               |
| Commits             | One per phase                                                                                                          |
| ADR                 | Two for the whole area: the frontend family shape, the rule design                                                     |
| Done                | The invented rule ids are gone, the aux files are served, the rules pass                                               |

## Evidence base (measured 2026-10-21)

`skills/rule-frontend-svelte/SKILL.md` is **509 lines**, with a `guardrails/`
folder that exports exactly one rule, and 10 auxiliary files.

| Folder        | Files | Lines |
| ------------- | ----- | ----- |
| `checklists/` | 2     | 69    |
| `knowledge/`  | 1     | 304   |
| `prompts/`    | 4     | 103   |
| `templates/`  | 3     | 87    |

### The Guardrails section names eleven rules that do not exist

The section at line 171 is a checklist of `guardrail-*` ids:

```
guardrail-no-css-classes, guardrail-no-inline-styles, guardrail-semantic-html,
guardrail-external-css, guardrail-barrel-file, guardrail-data-part,
guardrail-no-framework-css, guardrail-svelte-specific, guardrail-jsdoc-required,
guardrail-css-comments-required, guardrail-a11y-test-required
```

The engine exports **70 rule ids and not one of them starts with `guardrail-`**.
The real names are `no-css-classes`, `external-css`, `data-part-naming`,
`jsdoc-required`, `css-comments-required`, and so on. The whole list is
invented: a reader who tries to run one of those ids finds nothing, and
`svelte-specific` is not a rule at all - it is a paragraph.

The same section also points at `rule-styleguide -> comments.md`, `-> css.md` and
`-> a11y.md`, which do not exist: `skills/rule-styleguide/` contains only
`SKILL.md`, and those three subjects are separate skills.

### The scaffold block returns 325 lines

`## Guardrails (Testable Assertions)` prefix-matches the parser's end marker
`## Guardrails` at line 171, before `## Project Scaffolding` at line 185, so the
slice runs to the end of the file. Measured: **325 lines returned**. One of the
seven skills sharing this bug (see `rule-frontend-vue` for the full table).

### Core Rules

Six lines: five shared with every framework leaf, plus one that is genuinely
Svelte's own (`<style>` is scoped by the compiler, so it is the primary
mechanism). Verified against the engine:

```
scoped <style> in a .svelte file -> FAIL: css-comments-required only, not external-css
class="x"                        -> FAIL: data-part-naming
```

So `external-css` explicitly allows `<style>` for Svelte, which makes the
sixth rule real and the other five copies.

### A house rule with an undocumented exception

`rule-platform-web` says "Zero inline styles - all styling in external `.css`
files via `<link>` or `adoptedStyleSheets`", and the repository's own global
instruction block repeats it. Svelte's compiler-scoped `<style>` is the
exception, and the engine encodes it while the umbrella does not say so. Not
fixed here; recorded so the umbrella plan can name it.

### Reach

| Door                        | State                                                     |
| --------------------------- | --------------------------------------------------------- |
| `rule-frontend` area router | listed                                                    |
| `rule-mcp` dispatcher       | listed                                                    |
| Inbound links               | 3 skills: `rule-frontend`, `rule-platform-web`, `rule-ui` |

## Target shape

The body keeps: the component pattern, the store-to-runes mapping, lists and
conditionals, state management, the barrel pattern, the ten Svelte 5 patterns,
and the forms section. Around 250 lines.

`references/` receives the file tree, the CSS loading detail, the performance
playbook, and the four folders moved as-is.

## The six rules

| id                               | Rejects                                                                                | Reads                       | Tier | Today                     |
| -------------------------------- | -------------------------------------------------------------------------------------- | --------------------------- | ---- | ------------------------- |
| `svelte-no-class-directive`      | `class:name` directives (the plain `class=` attribute is caught by `data-part-naming`) | `code`                      | B    | existing, keep            |
| `svelte-guardrail-ids-real`      | A rule id named in the body that no guardrails folder exports                          | `code` + `context.ruleIds`  | B    | **red**: 11 invented ids  |
| `svelte-scaffold-terminated`     | A `## Project Scaffolding` block the parser cannot close                               | `code`                      | B    | **red**: 325 lines        |
| `svelte-aux-served`              | A companion file no surface reaches and the body does not declare                      | `context.fileList`          | B    | **red**: 10 files         |
| `svelte-no-stale-file-ref`       | A reference to a file that does not exist                                              | `code` + `context.fileList` | B    | **red**: three references |
| `svelte-no-duplicate-core-rules` | A restatement of the shared markup and CSS rules                                       | `code`                      | B    | **red**: five lines       |

## Phase 0 - Decisions

- [x] ADR (area): the frontend family shape, shared with the other leaves, and
      the Svelte `<style>` exception stated once (ADR 325 amended 2026-12-25).
- [x] ADR (area): the rule design, Tier B, dual detection, and the
      rule-id-exists rule this leaf motivated (already covered by ADR 326; per-leaf `*-guardrail-ids-real`).

## Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/frontend-svelte/`: `clean/`, `invented-rule-ids/`,
      `unterminated-scaffold/`, `unserved-aux/`, `stale-file-ref/`,
      `core-rules-restated/`, each with a one-line `README.md`.
- [x] Six `CORPUS` pairs bound to `rule-frontend-svelte`, including the existing
      class-directive pair if it is missing.
- [x] Suites written and watched to fail with "rule not found".

## Phase 2 - The rules

- [x] Add the five new rules beside `_svelte-no-class-directive.js`.
- [x] `guardrails:` frontmatter gains the new ids, equal to the exports.
- [x] Green the Phase 1 suites.

## Phase 3 - Fix the Guardrails section

- [x] Replace the 11 invented ids with the real ones, or delete the checklist
      and point at `rule-styleguide-css`, `-html`, `-a11y` and `-comments`.
- [x] The three dangling `rule-styleguide -> *.md` references become links to
      the skills that own them.
- [x] Fix the scaffold block, together with the six other affected skills (already satisfied: catalog scaffold findings are 0 since d89a8661; the Svelte exact heading was fixed in d89a8661).

## Phase 4 - Split and serve

- [x] Move the file tree, CSS loading and performance sections into
      `references/`; move the four folders under `references/` too.
- [x] Core Rules collapse to the one Svelte-specific line plus a pointer.
- [x] Consume the served-references surface from `rule-platform-desktop`.

## Phase 5 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-frontend-svelte/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] Scaffold extraction check across all seven affected skills.
- [x] Rule-id check across the catalog: no skill names a rule that does not
      exist.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                                 | Class       | Model                     | Why                            |
| ------------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions                  | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red)       | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules                  | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Fix the Guardrails section | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 4 - Split and serve            | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 5 - Verification               | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-frontend-svelte/guardrails/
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

- Phase 0 complete without a new area ADR: ADR 325 was amended 2026-12-25 to
  record the Svelte compiler-scoped `<style>` exception once (engine already
  allows `<style>` in `.svelte` via external-css; umbrella text fix stays with
  its own plan); ADR 326 already covers the Tier B rule design, dual detection
  and the rule-id-exists rule, applied per leaf as `*-guardrail-ids-real`.
- Known state folded in: the Phase 3 scaffold box is already satisfied because
  `d89a8661` gave Svelte the exact `## Guardrails` heading and brought catalog
  scaffold findings to 0. The invented `guardrail-*` ids and the CSS Modules
  finding stay for Phase 3.
- Phase 5 complete: svelte suite 10/10; corpus/routing/router-child 11/11
  (routing 79/101 and 98/101); scaffold extraction check across all seven
  affected skills ok (no extracted block contains Guardrails, findings 0);
  svelte leaf 0 findings; catalog rule-id 0; census current, lint exit 0 and
  `node --check` ok; no `typecheck` script exists.
- Phase 4 complete: four auxiliary folders under `references/`; file tree, CSS
  loading detail and the whole performance section (workflow, ten patterns,
  decision matrix, supporting resources) moved to
  `references/{file-tree,css-loading,performance}.md`; Core Rules keep the
  Svelte `<style>` line plus one pointer at owners; body 237 lines (target
  ~250). Line map: Core Rules 10, File Tree 8, Component Pattern 41, CSS
  Loading 6, mapping 19, Lists and Conditionals 16, State Management 20,
  Barrel 9, Project Scaffolding 8, Guardrails 14, Performance pointer 7,
  Forms 52, See also 5. Svelte rule scan 0 findings; resource count 202 for
  `rule://rule-frontend-svelte/references`.
- Phase 3 complete: eleven invented `guardrail-*` ids and three dangling
  references replaced by `## Guardrails` pointing at `rule-styleguide-css`,
  `-html`, `-a11y`, `-comments` and listing the six real Svelte rule ids;
  comments/CSS Modules note records the `<style>` exception and allowed CSS
  Modules. Svelte leaf scan after edit: 1 finding left for Phase 4
  (`svelte-no-duplicate-core-rules`, 5 restated lines); stale-ref, guardrail-id
  and CSS Modules findings 0.
- Phase 2 complete: five new Tier B advisory rules beside
  `svelte-no-class-directive` (`svelte-guardrail-ids-real`,
  `svelte-scaffold-terminated`, `svelte-aux-served`,
  `svelte-no-stale-file-ref`, `svelte-no-duplicate-core-rules`) with
  `_svelte-source.js` helper, `index.js` and matching frontmatter; leaf-scoped
  id/stale-ref checks skip other skills; corpus all six 1.00/1.00; no promotion
  step exists. Catalog scan before Phase 3/4: Svelte leaf 3 findings (11
  invented ids, 1 stale reference, 5 restated core rules); catalog-wide:
  aux-served 12, no-duplicate-core-rules 14, guardrail ids 1 (Svelte only),
  stale ref 1 (Svelte only); scaffold clean. Census 298 rules in 57 dirs.
- Phase 1 complete: six fixture trees, `frontend-svelte-corpus.mjs` with five
  new-rule pairs (ten entries; `svelte-no-class-directive` already has its pair
  in `guardrail-corpus.mjs`, no duplicate added), and five red suites failing
  with `rule not found`.
- Path corrections: fixture trees live under
  `scripts/__tests__/fixtures/frontend-svelte/`; shared pairs live in
  `frontend-svelte-corpus.mjs` spread into the scores fixture, not the
  ratcheted `guardrail-corpus.mjs`; verification gates use
  `packages/mcp/core/...`. Re-measured state: body 509 lines, one guardrail
  (`svelte-no-class-directive`), ten auxiliary files.
- The invented-id checklist is the most misleading thing found in this series
  after the scaffold bug: eleven names that look runnable and are not. A reader
  following the section would try `guardrail-external-css` and get nothing.
  `svelte-guardrail-ids-real` is worth adding catalog-wide, like
  `router-dead-link` was.
- The `<style>` exception is real and the engine already encodes it. The gap is
  documentation: `rule-platform-web` claims a blanket rule that Svelte cannot
  follow, and the umbrella plan should name the exception rather than repeat
  the absolute.
- `knowledge/svelte-performance-playbook.md` (304 lines) is the third playbook
  of its kind, after Astro's and Vue's. Three copies of a review methodology is
  a candidate for one owned reference, not three, and that decision belongs to
  the area, not to this leaf.
