# rule-backend-node - plan

Status: `done`
Notes: Phase 4 verification green; node closed 15/15 (nine Node rules, scaffold dry run against Express rules; leaf 0 findings, catalog 0). Index row `#73`.

Area: backend, leaf and the area's scaffolding runbook. **395 lines**, three
files: the body plus `assets/templates/scripts/create-tool.ts` and
`create-agent.ts`. It inherits the router's six rules through
`inherits: [rule-backend]`.

## Evidence base (measured 2026-10-21)

Shape: `# Scaffolding Backend Node`, then project profile, dependency baseline,
required layout, build order in numbered steps (baseline files, bootstrap the
Express app, fill in the domain modules, ...), and a closing section.

It is a runbook in the catalog, and
the only one whose scaffold produces a **server**.

### The two shipped scripts are unserved and unrun

`assets/templates/scripts/create-tool.ts` and `create-agent.ts` are referenced by
the body, read by no surface (`serveResource` serves `SKILL.md` only), linted by
no scope (`pnpm lint` covers `bin/ src/ tests/`), and run by no test. Same blind
spot as the frontend workers examples, in a third
place.

### It bootstraps Express while sitting above Express

Step 2 is "Bootstrap the Express app". The catalog has a dedicated Express leaf
with its own middleware, error-handling and shutdown rules. So the runbook
generates an app that the framework leaf would then tell you to rewrite - unless
the generated bootstrap already follows those rules, which nothing checks.

That is the single most actionable finding here: **the scaffold and the framework
leaf must agree**, and today the only thing connecting them is prose.

### Reach

| Door                       | State                                              |
| -------------------------- | -------------------------------------------------- |
| `rule-backend` area router | listed                                             |
| `rule-mcp` dispatcher      | listed                                             |
| Inbound links              | the area router, `rule-platform`, the GraphQL leaf |

## The five rules

| id                                      | Rejects                                                                          | Tier | Today              |
| --------------------------------------- | -------------------------------------------------------------------------------- | ---- | ------------------ |
| `node-scaffold-matches-framework-rules` | A generated Express bootstrap that breaks `express-*` rules                      | B    | n/a                |
| `node-assets-served`                    | A shipped template script no surface reaches and the body does not declare       | B    | **red**: two files |
| `node-assets-run`                       | A template script with no test or dry run                                        | B    | **red**            |
| `node-env-validated-at-boot`            | `process.env.X` read at use site instead of validated once at startup            | B    | n/a                |
| `node-owner-named`                      | A section delegating tests, containers or observability without naming the owner | B    | partially red      |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-backend` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR (area): the backend family shape, including the rule that a scaffolding
      runbook must produce code the framework leaf accepts.
- [x] ADR (area): the rule design, Tier B, dual detection.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/backend-node/`: `clean/`, `scaffold-breaks-framework-rule/`,
      `unserved-assets/`, `env-at-use-site/`, each with a one-line `README.md`.
- [x] Nine `CORPUS` pairs bound to `rule-backend-node` (five core + four backlog ids).
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-backend-node/guardrails/`: five rule files plus `index.js`.
- [x] `guardrails:` frontmatter lists them; `inherits: [rule-backend]` stays.
- [x] Green the Phase 1 suites.

### Phase 3 - Make the scaffold checkable

- [x] A dry run generates the app into a temp directory and runs the
      `rule-backend-express` rules over the result.
- [x] The two template scripts are served (the references surface planned in
      `rule-platform-desktop`) or declared in the body.
- [x] Trim the prose that restates the router's layout section.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-backend-node/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] Scaffold dry run green against the Express rules.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 129 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `outbound-timeout`, `bounded-concurrency`, `no-sync-blocking`, `graceful-shutdown`.

The fixtures-first, implementation, and verification phases above include these
rules. They remain planned until those phase checkboxes close.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                                  | Class       | Model                     | Why                            |
| ------------------------------------- | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions                   | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red)        | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules                   | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Make the scaffold checkable | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 4 - Verification                | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Open notes

- Phase 4 complete: Node guardrail suite 22/22 including scaffold dry run;
  corpus/routing/router-child 11/11 (routing 80/101 and 98/101); scaffold dry
  run green against `rule-backend-express` (0 express failures); Node leaf 0
  findings and catalog 0 for the nine rules; census current, lint exit 0 and
  `node --check` ok; no `typecheck` script exists.
- Phase 3 complete: `_scaffold-dry-run.test.mjs` creates a temp directory,
  copies and runs `create-tool.ts`/`create-agent.ts` (emitting
  `src/tools/sample-tool.tool.ts` and `src/agents/sample-agent.agent.ts`),
  writes a conforming Express bootstrap and runs the `rule-backend-express`
  rules over all generated files; the dry run surfaced that the Express
  error-handler rules did not parse typed TS parameters, fixed in
  `_error-handler.js`/`_error-middleware-last.js`. Template scripts are
  declared by relative path in the layout section and covered by the dry-run
  test (`node-assets-served`/`node-assets-run` cleared); local-first storage
  prose trimmed to a `rule-backend` pointer and Required layout opens with the
  router pointer; section 4 names `rule-devops-testing` (`node-owner-named`
  cleared). Node leaf 0 findings, catalog 0; leaf 384 lines.
- Phase 2 complete: nine Tier B rules in
  `skills/rule-backend-node/guardrails/` (five core + four retained backlog
  ids) with `_backend-node-source.js`, `index.js` and frontmatter listing nine
  while keeping `inherits: [rule-backend]`; boundary comments separate
  `graceful-shutdown` from `express-graceful-shutdown` and `no-sync-blocking`
  from `express-no-sync-fs-in-handler`; inherited area rules not restated;
  corpus all nine 1.00/1.00; no promotion step. Catalog scan: Node leaf 3
  rules — `node-assets-served` 2 (`assets/templates/scripts/create-tool.ts`,
  `create-agent.ts` not declared by path), `node-assets-run` 2 (same scripts
  no test/dry run), `node-owner-named` 1 (`4 - Ship the generators and the
test suite`); all other skills 0. These are Phase 3 targets.
- Phase 1 complete: fixture trees `clean/`,
  `scaffold-breaks-framework-rule/`, `unserved-assets/`, `assets-unrun/`,
  `env-at-use-site/`, `unnamed-owner/`, `missing-outbound-timeout/`,
  `unbounded-concurrency/`, `sync-blocking/`, `missing-graceful-shutdown/`
  under `scripts/__tests__/fixtures/backend-node/` with one-line READMEs; nine
  `CORPUS` pairs in `scripts/__tests__/fixtures/backend-node-corpus.mjs` for
  five core ids and four backlog ids, spread into `_scores.fixture.mjs`; nine
  red suites fail `rule not found` (tests 9, fail 9) and `_accuracy` reports
  the nine ids invented/missed until Phase 2; inherited area rules get no
  duplicate fixtures.
- Phase 0 complete: ADR 340 adopts ADR 335/336 and records the
  scaffolding-runbook contract — a runbook in this catalog must generate code
  the owning framework leaf accepts; the Node runbook's Express bootstrap obeys
  `rule-backend-express` (wrapped async handlers, four-arg error handler last,
  graceful shutdown before exit, no sync fs in handlers) and Phase 3 proves it
  with a temp-directory dry run running the Express rules over the generated
  app. `rule-backend` keeps umbrella + HTTP hardening; `inherits:
[rule-backend]` stays no copies. Nine Tier B advisory rules, no promotion:
  five core (`node-scaffold-matches-framework-rules`, `node-assets-served`,
  `node-assets-run`, `node-env-validated-at-boot`, `node-owner-named`) plus
  four retained backlog ids (`outbound-timeout`, `bounded-concurrency`,
  `no-sync-blocking`, `graceful-shutdown`) with fixtures, corpus pairs, suites
  and frontmatter; boundary comments planned for `graceful-shutdown` vs
  `express-graceful-shutdown` and `no-sync-blocking` vs
  `express-no-sync-fs-in-handler`. Fixture paths corrected to
  `scripts/__tests__/fixtures/backend-node/` and corpus
  `backend-node-corpus.mjs`; Phase 1 corpus count corrected to nine.
- This is the leaf where a scaffolding runbook and a framework leaf can silently
  disagree. A generated app is the one artifact a reader runs unseen, so the
  agreement has to be a test, not a paragraph.
- The two `create-*.ts` scripts are the only TypeScript in the catalog outside
  `src/`. They are also the only scaffold helpers that generate agents, which
  makes them the closest thing to the retired `rule-platform-agent` content that
  survived (ADR 143).
