# rule-frontend-angular - plan

Status: `done`
Notes: Phase 5 verification green; rule-id and scaffold catalog checks 0 findings. Index row `#55`.

Area: frontend, framework leaf and the last leaf before the area router.
Sibling plans: `rule-frontend-vue`, `rule-frontend-svelte`,
`rule-frontend-solidjs`, `rule-frontend-react` (same shape),
`rule-frontend-workers` and `rule-frontend`.

## Scope decisions (owner)

Inherited from the platform, meta and workers interviews, 2026-10-21:

| Question            | Decision                                                                                                                                            |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope of this pass  | **Plan only**                                                                                                                                       |
| Identity            | Thin body plus served references: the Angular patterns and the signal mapping stay, the playbook and the forms material move out                    |
| Existing guardrails | **Extend, do not replace**: the skill owns `angular-no-ngclass`; the plan adds rules around it, including one for a core rule that nothing enforces |
| Contradiction       | The CSS Modules question is decided for the whole area, in the React plan's ADR line, and applied here too                                          |
| Aux files           | The 10 files under `checklists/`, `knowledge/`, `prompts/` and `templates/` move into `references/` and get served                                  |
| Scaffold block      | Fixed here and in the six other affected skills, one catalog-level item                                                                             |
| Shared owners       | `rule-styleguide-*` own markup, CSS, a11y; `rule-platform-web` owns budgets; `rule-frontend` owns the framework choice                              |
| Rule set            | Seven rules including the existing one, all Tier B (advisory)                                                                                       |
| Detection           | Both: section and table parsing, plus injected `fileList`                                                                                           |
| Fixtures            | Shared corpus pairs plus skill trees on disk                                                                                                        |
| Flow                | Failing test first                                                                                                                                  |
| Gates               | Skill suite, corpora, catalog clean, census, lint and typecheck, plus the scaffold and rule-id checks                                               |
| Commits             | One per phase                                                                                                                                       |
| ADR                 | Two for the whole area: the frontend family shape, the rule design                                                                                  |
| Done                | The invented ids are gone, the unenforced core rule has a rule, and the set passes                                                                  |

## Evidence base (measured 2026-10-21)

`skills/rule-frontend-angular/SKILL.md` is **496 lines**, with a `guardrails/`
folder exporting exactly one rule, and 10 auxiliary files.

| Folder        | Files | Lines |
| ------------- | ----- | ----- |
| `checklists/` | 2     | 70    |
| `knowledge/`  | 1     | 249   |
| `prompts/`    | 4     | 111   |
| `templates/`  | 3     | 113   |

### Eleven invented rule ids, all prefixed

The `## Guardrails (Testable Assertions)` checklist names eleven ids, every one
of them `guardrail-*`:

```
guardrail-no-css-classes, guardrail-no-inline-styles, guardrail-semantic-html,
guardrail-external-css, guardrail-barrel-file, guardrail-data-part,
guardrail-no-framework-css, guardrail-angular-specific,
guardrail-jsdoc-required, guardrail-css-comments-required,
guardrail-a11y-test-required
```

The engine exports 70 ids and none starts with `guardrail-`. This is the same
defect as `rule-frontend-svelte`, in the same words, in a different skill:
whoever wrote one checklist copied it to the other.

### A core rule nothing enforces

Core Rule 7 is "Standalone components - no NgModules, `standalone: true`". No
rule anywhere in the catalog mentions `NgModule`: grepping the guardrail
folders returns nothing. The skill's second-strongest claim about how Angular
should be written is unenforced, while its weakest claims have rules.

### The CSS Modules contradiction, again

This skill's `guardrail-no-framework-css` line says "no CSS Modules". The
engine allows them, and its own rule description says so:

```
external-css rule text: "... or framework-native imports (Angular styleUrls,
Svelte <style>, CSS Modules or plain import for React/Solid)."

import styles from "./a.module.css";   -> PASS
@Component({ styleUrls: ["./a.css"] }) -> PASS
<div [ngClass]="x">                    -> FAIL: data-part-naming, angular-no-ngclass
```

So the skill forbids what the checker documents as allowed. The React leaf has
the same contradiction; the area ADR decides it once for both.

### The scaffold block returns 327 lines

`## Guardrails (Testable Assertions)` prefix-matches the parser's end marker at
line 156, before `## Project Scaffolding` at 170, so the slice runs to the end
of the file: **327 lines returned**. One of the seven skills with this bug.

### Core Rules

Seven lines: five shared with every framework leaf, plus two that are
Angular's own (`styleUrls` as the CSS mechanism, standalone components). The
duplication is the five; the two are the reason this leaf exists.

### Reach

| Door                        | State                             |
| --------------------------- | --------------------------------- |
| `rule-frontend` area router | listed                            |
| `rule-mcp` dispatcher       | listed                            |
| Inbound links               | the area router and the ui skills |

## Target shape

The body keeps: the component pattern, the signal mapping, CSS loading,
`@`-syntax lists and conditionals, the barrel pattern, the ten Angular patterns,
and the forms section. Around 250 lines.

`references/` receives the file tree, the CSS loading detail, the performance
playbook, the forms detail, and the four folders moved as-is.

## The seven rules

| id                                | Rejects                                                           | Reads                      | Tier | Today               |
| --------------------------------- | ----------------------------------------------------------------- | -------------------------- | ---- | ------------------- |
| `angular-no-ngclass`              | `[ngClass]` instead of `[attr.data-part]`                         | `code`                     | B    | existing, keep      |
| `angular-no-ngmodule`             | An `@NgModule` in a standalone-components codebase                | `code`                     | B    | n/a: no rule exists |
| `angular-guardrail-ids-real`      | A rule id named in the body that no guardrails folder exports     | `code` + `context.ruleIds` | B    | **red**: 11 of 11   |
| `angular-css-modules-consistent`  | A body that forbids what the engine's rule documents as allowed   | `code`                     | B    | **red**             |
| `angular-scaffold-terminated`     | A `## Project Scaffolding` block the parser cannot close          | `code`                     | B    | **red**: 327 lines  |
| `angular-aux-served`              | A companion file no surface reaches and the body does not declare | `context.fileList`         | B    | **red**: 10 files   |
| `angular-no-duplicate-core-rules` | A restatement of the shared markup and CSS rules                  | `code`                     | B    | **red**: five lines |

## Phase 0 - Decisions

- [x] ADR (area): the frontend family shape, shared with the other leaves (ADR 325).
- [x] ADR (area): the rule design, Tier B, dual detection, the rule-id rule, the
      CSS Modules verdict, and a rule per framework's signature mistake (ADR 326).

## Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/frontend-angular/`: `clean/`, `ngmodule/`,
      `invented-rule-ids/`, `css-modules-contradiction/`,
      `unterminated-scaffold/`, `unserved-aux/`, each with a one-line
      `README.md`.
- [x] Seven `CORPUS` pairs bound to `rule-frontend-angular`, including the
      existing `angular-no-ngclass` pair if it is missing.
- [x] Suites written and watched to fail with "rule not found".

## Phase 2 - The rules

- [x] Add the six new rules beside `_angular-no-ngclass.js`.
- [x] `guardrails:` frontmatter gains the new ids, equal to the exports.
- [x] Green the Phase 1 suites.

## Phase 3 - Fix the checklist and the contradiction

- [x] The eleven `guardrail-*` ids become real ids, or the checklist goes and
      the section points at `rule-styleguide-css`, `-html`, `-a11y`, `-comments`.
- [x] The three `rule-styleguide -> *.md` references become links to the skills.
- [x] Apply the CSS Modules verdict from the area ADR here and in the React leaf.
- [x] Fix the scaffold block with the other six affected skills.

## Phase 4 - Split and serve

- [x] Move the file tree, CSS loading, performance and forms detail into
      `references/`; move the four folders under `references/` too.
- [x] Core Rules keep the two Angular lines and point at the owners for the rest.
- [x] Consume the served-references surface from `rule-platform-desktop`.

## Phase 5 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-frontend-angular/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] Rule-id and scaffold checks across the catalog.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                                              | Class       | Model                     | Why                            |
| ------------------------------------------------- | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions                               | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red)                    | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules                               | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Fix the checklist and the contradiction | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 4 - Split and serve                         | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 5 - Verification                            | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-frontend-angular/guardrails/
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

- Phase 0 complete: ADR 325 fixes the frontend family shape (thin body plus
  served `references/`, core rules delegated to `rule-styleguide-*` owners,
  `rule-frontend` owns the framework choice, area verdicts apply to every
  leaf); ADR 326 fixes the Tier B dual-detection rule design, the rule-id check,
  the CSS Modules verdict (allowed, matching the external-CSS rule), the
  scaffold terminator contract, the signature-mistake rule per framework and
  the seven Angular rule ids. Existing state re-measured at 607 lines with ten
  auxiliary files and one `angular-no-ngclass` rule; evidence line count in the
  plan (496) is stale.
- Phase 5 complete: angular guardrail suite 17/17; corpus/routing/router-child
  11/11 (routing 79/101 and 98/101); rule-id check scoped to the Angular leaf
  and 0 findings across the catalog; scaffold check 0 findings; census current,
  lint exit 0 and `node --check` ok; no `typecheck` script. Other catalog
  findings from Angular-owned global rules are documented gaps on other leaves
  (aux-served, duplicate-core, CSS Modules) for their own plans.
- Phase 4 complete: four auxiliary folders moved under `references/`
  (`checklists/`, `knowledge/`, `prompts/`, `templates/`); file tree, CSS
  loading, performance and forms detail moved to
  `references/{file-tree,css-loading,performance,forms}.md`; Core Rules keep
  the two Angular lines and point at `rule-styleguide-*` owners; body 238
  lines; angular rule scan 0 findings; references surface serves the moved
  files (`rule://rule-frontend-angular/references`). Duplicate-core rule now
  ignores frontmatter and headings so it only judges body restatements.
- Phase 3 complete: Angular checklist of eleven invented ids replaced by owner
  links (`rule-styleguide-css`, `-html`, `-a11y`, `-comments`) and the seven
  real Angular rule ids; three `rule-styleguide -> *.md` references removed;
  CSS Modules verdict applied in Angular and React; decorated Guardrails
  headings renamed to exact `## Guardrails` in Angular and Svelte (other five
  scaffold-bearing skills already used exact headings). Angular rule scan after
  the edit: 1 finding left (`angular-no-duplicate-core-rules`, 5 lines) for
  Phase 4; scaffold findings 0; guardrail id findings 0; CSS Modules findings
  remain only on Svelte and rspack (outside this leaf's phase).
- Phase 2 complete: six new Tier B advisory rules beside `angular-no-ngclass`
  (`angular-no-ngmodule`, `angular-guardrail-ids-real`,
  `angular-css-modules-consistent`, `angular-scaffold-terminated`,
  `angular-aux-served`, `angular-no-duplicate-core-rules`) with helper
  `_angular-source.js`, `index.js` and matching frontmatter; corpus all seven
  at 1.00/1.00; no promotion step exists. Catalog scan before Phase 3/4:
  angular leaf 4 findings (11 invented ids, 1 CSS Modules ban, 1 scaffold
  terminator, 5 restated core rules); catalog-wide counts: aux-served 13,
  css-modules-consistent 4, guardrail-ids-real 2, no-duplicate-core-rules 18,
  scaffold-terminated 2; no-ngmodule and no-ngclass clean. Census 282 rules in
  56 skill directories.
- Phase 1 complete: six fixture trees, `frontend-angular-corpus.mjs` with six
  new rule pairs (twelve entries; `angular-no-ngclass` already has its pair in
  `guardrail-corpus.mjs`, no duplicate added), and six red suites failing with
  `rule not found`.
- Path corrections: fixture trees live under
  `scripts/__tests__/fixtures/frontend-angular/`; shared pairs live in
  `frontend-angular-corpus.mjs` spread into the scores fixture, not the
  ratcheted `guardrail-corpus.mjs`; verification gates use
  `packages/mcp/core/...`, and the rule-id/scaffold catalog checks run through
  the guardrails and skills suites.
- The copied checklist is the clearest evidence in this series that the
  invented-id defect is not a typo: two skills carry the same eleven names,
  which means it was copied from a template instead of written against the
  engine. The rule that checks ids against the exports is the fix, and it is
  worth more than the eleven corrections.
- `angular-no-ngmodule` is the same kind of rule as
  `solidjs-no-props-destructuring`: the framework's signature mistake, in the
  body, with no rule behind it. The area ADR should make that a pattern: every
  framework leaf owns at least one rule for the mistake its own framework
  punishes.
- With this leaf planned, the frontend area has one plan left: the router.
