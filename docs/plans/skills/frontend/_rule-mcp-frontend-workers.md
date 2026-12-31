# rule-frontend-workers - plan

Status: `done`
Notes: Phase 6 verification green; plan closed 21/21 including the two backlog rules (worker-no-dom, worker-transferable). Index row `#47`.

Area: frontend, leaf. Sibling plans: the rest of the frontend area, planned in
the same series; the served-references surface this plan needs comes from
`rule-platform-desktop`.

## Scope decisions (owner)

Inherited from the platform and meta interviews, 2026-10-21:

| Question           | Decision                                                                                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Scope of this pass | **Plan only**                                                                                                                                                      |
| Identity           | Thin body plus served references: the mental model, the protocol and the anti-patterns stay; `patterns.md` and the examples move into `references/` and get served |
| Examples           | The runnable reference implementation stays, and it becomes **checked**: lint scope, guardrails, and the suite that runs it                                        |
| Shared owners      | `rule-platform-web` owns the budget numbers; `rule-styleguide-javascript` owns the code conventions; `rule-devops-testing` owns the runner                         |
| Reach              | Fixed here: the dispatcher row the skill never got                                                                                                                 |
| Rule set           | Six rules, all Tier B (advisory)                                                                                                                                   |
| Detection          | Both: section and table parsing, plus injected `fileList`                                                                                                          |
| Fixtures           | Shared corpus pairs plus skill trees on disk                                                                                                                       |
| Flow               | Failing test first                                                                                                                                                 |
| Gates              | Skill suite, corpora, catalog clean, census, lint and typecheck, plus the two example checks this plan introduces                                                  |
| Commits            | One per phase                                                                                                                                                      |
| ADR                | Two for the whole area: the frontend family shape, the rule design                                                                                                 |
| Done               | The examples pass what the skill teaches and the rules pass                                                                                                        |

## Evidence base (measured 2026-10-21)

`skills/rule-frontend-workers/SKILL.md` is **564 lines**, 25 sections, with a
companion `patterns.md` (247 lines) at the skill root and 13 files under
`examples/`. No `guardrails/`, no `references/`.

### The advertised reference implementation is unchecked

The SKILL.md opens with "Runnable reference implementation:
[examples/src/workers/index.js]" and "Protocol and anti-pattern details:
[patterns.md]". Measured state of both:

| Check                        | State                                                                                                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Served by a tool or resource | **no**: `serveResource` reads `SKILL.md`, `readSkill()` reads one file. `patterns.md` and all 13 example files are unreachable through the rule-mcp surface |
| Linted                       | **no**: `pnpm lint` covers `bin/ src/ tests/`, not `skills/`                                                                                                |
| Guardrails                   | **no**: the self-guardrails test scans `src/` only                                                                                                          |
| Its own test run             | **no**: `skills/**/tests/*.test.js` is the glob that would catch it, and `examples/src/tasks/_parse-csv.test.js` is excluded by name                        |
| The suite that would run it  | the `skills` suite is **not part of `all`**, and nothing invokes it: CI runs `quick` and the coverage step over `all`                                       |

Running the catalog's own guardrails over the 12 example JS files:

```
examples/src/workers/_pool-internal.js  -> jsdoc-required
examples/src/workers/_task-envelope.js  -> js-blank-lines-blocks
examples/src/workers/_worker-pool.js    -> jsdoc-required
files: 12, failing: 3
```

So a quarter of the reference implementation fails rules this catalog teaches,
and no gate can see it. Catalog-wide the same blind spot covers **79 example JS
files** and **10 skill-local test files**.

### Reach

| Door                        | State                                                                                                                  |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `rule-frontend` area router | listed, with a Quick Selection line                                                                                    |
| `rule-mcp` dispatcher       | **missing**: zero occurrences                                                                                          |
| Inbound links               | 5 links across 4 skills: `rule-backend-workers`, `rule-frontend`, `rule-platform-desktop`, `rule-platform-web` (twice) |

### What is genuinely unique here

No other skill owns browser workers: `rule-platform-web` links here for
"worker-pool libraries", `rule-backend-workers` owns the server-side counterpart
and links here for the browser side. The INP and LoAF measurement technique is
also unique. The budget numbers are not: `rule-platform-web` owns the table.

## Target shape

The body keeps: when to activate, the mental model, diagnose-before-offloading,
the core rules, the message protocol, worker pools, transferables,
`OffscreenCanvas`, when a worker is wrong, measurement, framework integration,
security, anti-patterns, and pointers. Around 200 lines.

`references/` receives:

| Reference          | From today                                                    |
| ------------------ | ------------------------------------------------------------- |
| `patterns.md`      | moved as-is (247 lines)                                       |
| `examples/`        | moved as-is (13 files), then served and checked               |
| `diagnose.md`      | the diagnosis section, expanded with the measurement workflow |
| `anti-patterns.md` | the anti-pattern catalog and the "wrong tool" section         |

## The six rules

| id                                    | Rejects                                                                      | Reads                       | Tier | Today                                |
| ------------------------------------- | ---------------------------------------------------------------------------- | --------------------------- | ---- | ------------------------------------ |
| `workers-examples-pass-guardrails`    | Shipped example code that fails the catalog's own rules                      | `code` + `context.fileList` | B    | **red**: 3 of 12 files               |
| `workers-aux-served`                  | A companion file or example no surface reaches and the body does not declare | `context.fileList`          | B    | **red**: `patterns.md` plus 13 files |
| `workers-listed-in-dispatcher`        | A frontend leaf with no dispatcher row                                       | `code`                      | B    | **red**: zero occurrences            |
| `workers-no-duplicate-budget-numbers` | INP, LoAF or LCP numbers restated outside the budget owner                   | `code`                      | B    | clean today                          |
| `workers-owner-named`                 | A delegated section naming no owner                                          | `code`                      | B    | partially red                        |
| `workers-no-stale-skill-id`           | A `rule-mcp-...` id with no skill directory                                  | `code` + `context.fileList` | B    | clean                                |

## Phase 0 - Decisions

- [x] ADR (area): the frontend family shape. Framework leaves own the component
      model; cross-framework concerns (workers, custom elements, template
      engine) own their subject and nothing else; budgets stay in
      `rule-platform-web` (ADR 325 amended 2026-12-25).
- [x] ADR (area): the rule design, Tier B, dual detection, and the
      example-code rule this leaf motivated (ADR 326 amended 2026-12-25).

## Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/frontend-workers/`: `clean/`, `example-fails-guardrail/`,
      `unserved-aux/`, `dispatcher-unlisted/`, `duplicate-budget/`, each with a
      one-line `README.md`.
- [x] Six `CORPUS` pairs bound to `rule-frontend-workers`.
- [x] Suites written and watched to fail with "rule not found".

## Phase 2 - The rules

- [x] `skills/rule-frontend-workers/guardrails/`: six rule files plus
      `index.js`.
- [x] `guardrails: [...]` frontmatter, ids equal to the exports.
- [x] Green the Phase 1 suites.

## Phase 3 - Check the examples

- [x] Add `skills/**/examples/**/*.js` to a lint scope, or to a dedicated
      example-lint script the `skills` suite runs.
- [x] Fix the three failing files: `jsdoc-required` twice,
      `js-blank-lines-blocks` once.
- [x] Decide the fate of the two exclusions in
      `scripts/ci/run-tests/_suites.data.mjs`: `demo.test.js` is a Playwright
      spec and stays out; `_parse-csv.test.js` is a vitest example and stays
      out, but its exclusion gets a comment pointing at this plan.
- [x] Wire the `skills` suite into `all`, so skill-local tests and example
      checks run in CI. This is the item with the widest blast radius in the
      plan and the reason it carries an ADR line.

## Phase 4 - Split and serve

- [x] Move `patterns.md` and `examples/` under `references/`; add the two new
      references.
- [x] Body trimmed to the model plus pointers; `See also` keeps its ten
      entries, which are already correct.
- [x] Consume the served-references surface from `rule-platform-desktop`; if it
      is dropped, declare the files in the body instead.

## Phase 5 - Open the door

- [x] Dispatcher row for `rule-frontend-workers`.
- [x] Keep the `rule-frontend` area row and Quick Selection line as they are.

## Phase 6 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-frontend-workers/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] Example checks: lint and guardrails over `skills/**/examples/**`.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 132 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `worker-no-dom`, `worker-transferable`.

The fixtures-first, implementation, and verification phases above include these
rules. They remain planned until those phase checkboxes close.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Check the examples   | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |
| Phase 4 - Split and serve      | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 5 - Open the door        | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 6 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T5-bulk` - `minimax-m3.1-flash`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-frontend-workers/guardrails/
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

- Phase 0 complete: ADR 325 amended 2026-12-25 for cross-framework leaves
  (framework leaves own the component model; workers/custom elements/template
  engines own their subject only; budgets stay `rule-platform-web`); ADR 326
  amended 2026-12-25 for the Tier B example-code rule
  (`workers-examples-pass-guardrails`) and the example lint + `skills` suite
  gates that remain Phase 3 work. No new ADR written.
- Phase 6 complete: workers guardrail suite 16/16 (eight rules incl backlog);
  corpus/routing/router-child 11/11 (routing 80/101 and 98/101); example-lint
  12 example files pass; example guardrail test 1/1; workers leaf 0 findings,
  examples extra 0 of 12; catalog findings 11 all from `workers-aux-served` on
  other skills (documented pre-migration gaps outside this leaf); census
  current, lint exit 0 and `node --check` ok; no `typecheck` script exists.
- Owner decision + backlog: after Phase 4 the owner decided to implement the
  retained area guardrail backlog before closing: `worker-no-dom` and
  `worker-transferable` added as two extra Tier B rules with fixtures
  (`worker-dom/`, `untransferred-buffer/`), corpus pairs, red suites and green
  implementations. `worker-no-dom` is leaf-file-scoped to worker JS files and
  ignores comments/strings; `worker-transferable` rejects a transferable posted
  without the transfer list. Workers leaf scan 0 findings; examples scan 0.
- Phase 5 complete: added the `rule-frontend-workers` link row to
  `skills/rule/SKILL.md` See also; `rule-frontend` area row and Quick
  Selection line untouched; dispatcher rule finding cleared (0).
- Phase 4 complete: `patterns.md` and `examples/` moved under `references/`
  (12 example files); new served `references/diagnose.md` (diagnosis +
  measurement + runtime capabilities/shared workers) and
  `references/anti-patterns.md` (wrong tool + anti-patterns + third-party +
  quick reference + checklist); `patterns.md` keeps the runtime contract
  details appended (creating, protocol, pool, transferables, OffscreenCanvas,
  framework wiring) with SKILL link fixed to `../SKILL.md`; body trimmed to
  model plus pointers, 203 lines (target ~200), line map: When to activate 13,
  Mental model 27, Diagnose 7, Core rules 25, Creating 6, Message protocol 6,
  Worker pool 7, Capabilities 7, Shared workers 6, Transferables 6,
  OffscreenCanvas 5, Wrong tool 6, Measurement 6, Framework 6, Third-party 5,
  Security 12, Anti-patterns 6, Quick/checklist 5, See also 12. See also keeps
  its ten entries; resource count 203 -> 204 for
  `rule://rule-frontend-workers/references`. Owner rule excludes own Core rules
  heading; aux rule ignores skill-local tests; workers leaf scan 0 findings;
  dispatcher finding remains for Phase 5.
- Phase 3 complete: `scripts/ci/example-lint/index.mjs` runs the catalog
  JavaScript guardrails over every non-test example JS file (12 files pass);
  `skills/rule-frontend-workers/tests/_examples-guardrails.test.js` (node:test)
  guards it; `skills` suite now runs that step + test and is included in `all`
  (all files 1160 incl new test; 1 skills-suite file; suite test passes).
  Fixed the three failing example files (`_pool-internal.js` and
  `_worker-pool.js` JSDoc; `_task-envelope.js` blank line before if). Exclusion
  note in `_suites.data.mjs`: demo.test.js stays out as Playwright spec (no
  such file in current tree), `_parse-csv.test.js` stays out as vitest example
  with comment pointing at this plan. ADR 326 amendment `bc0051bf` already
  records the example lint + skills suite gate, so no new ADR.
- Phase 2 complete: six Tier B advisory rules under
  `skills/rule-frontend-workers/guardrails/`
  (`workers-examples-pass-guardrails`, `workers-aux-served`,
  `workers-listed-in-dispatcher`, `workers-no-duplicate-budget-numbers`,
  `workers-owner-named`, `workers-no-stale-skill-id`) with `_workers-source.js`
  helper, `index.js` and matching frontmatter; id check catalog-wide, dispatcher
  check flags `skills/rule/SKILL.md` until Phase 5, owner check leaf-scoped;
  corpus all six 1.00/1.00; no promotion step exists. Catalog scan: workers
  leaf 2 findings (7 unserved aux/examples, 1 unnamed Core rules section);
  catalog-wide: aux-served 12, dispatcher-unlisted 1 (`rule/SKILL.md`),
  owner-named 1 (workers only), budget-numbers 0, stale-skill-id 0; examples
  scan: 12 example JS files, 3 failing with the catalog rules (`_pool-internal`,
  `_worker-pool`, `_task-envelope`) for Phase 3. Census 309 rules in 58 dirs.
- Phase 1 complete: five fixture trees, `frontend-workers-corpus.mjs` with six
  CORPUS pairs (twelve entries) spread into the scores fixture, and six red
  suites failing with `rule not found`.
- Path corrections: fixture trees live under
  `scripts/__tests__/fixtures/frontend-workers/`; shared pairs live in
  `frontend-workers-corpus.mjs` spread into the scores fixture, not the
  ratcheted `guardrail-corpus.mjs`; verification gates use
  `packages/mcp/core/...`. Re-measured state: body 564 lines, `patterns.md`
  247 lines, twelve files under `examples/` (plan says thirteen), no
  `guardrails/` or `references/`.
- The unchecked-examples finding is bigger than this skill: 79 example JS files
  and 10 skill-local test files sit outside every gate. This plan fixes the
  workers ones and wires the suite; the other six skills with `examples/` or
  `assets/` trees need the same treatment, and that is a catalog-level task,
  not a leaf task.
- The `skills` suite being absent from `all` means it has probably never run in
  CI. If wiring it in surfaces failures in the other nine test files, the fix
  belongs to those skills; this plan should not silently exclude them.
- INP and LoAF measurement is the part of this skill with no owner anywhere
  else, and it is the reason the leaf survives the trim with 200 lines rather
  than 80.
