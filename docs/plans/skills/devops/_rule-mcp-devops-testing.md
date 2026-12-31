# rule-devops-testing - plan

Status: `done`
Notes: Phase 4 verification green; node closed 15/15 (ten rules incl four backlog and owner-decided overlaps). Index row `#57`.

Area: devops, leaf. Sibling plans: `rule-devops-observability`,
`rule-devops-docker`, `rule-devops-deploy-preview` (same series) and `rule-devops`
(the router, planned last).

## Scope decisions (owner)

Inherited from the platform, meta and frontend interviews, 2026-10-21:

| Question           | Decision                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Scope of this pass | **Plan only**                                                                                                                                                            |
| Identity           | It stays the catalog's test owner, and it gains the rules it has never had: this is the skill with the widest "See also" traffic and zero enforcement                    |
| Runner policy      | `testing-single-runner` becomes a rule, with the Expo/React Native exception pointing at the mobile rule that owns it                                                    |
| CI claims          | A claim about what runs in CI is checked against a suite that runs: the repository does not run its `skills` suite today, and this skill is where that statement belongs |
| Rule set           | Six rules, all Tier B (advisory)                                                                                                                                         |
| Detection          | Both: section and table parsing, plus injected `fileList` and config filename                                                                                            |
| Fixtures           | Shared corpus pairs plus skill trees on disk                                                                                                                             |
| Flow               | Failing test first                                                                                                                                                       |
| Gates              | Skill suite, corpora, catalog clean, census, lint and typecheck                                                                                                          |
| Commits            | One per phase                                                                                                                                                            |
| ADR                | Two for the whole area: the devops family shape, the rule design                                                                                                         |
| Done               | The runner policy and the coverage claim are enforceable and the rules pass                                                                                              |

## Evidence base (measured 2026-10-21)

`skills/rule-devops-testing/SKILL.md` is **366 lines**, one file only: no
`guardrails/`, no `references/`, no auxiliary folders.

It is the **most cited skill in the catalog** as an owner: the frontend, meta and
platform plans all defer to it for the runner, and two of them repeat its Expo
exception. It enforces nothing.

### What it claims, and whether anything checks it

| Claim in the body                                                                                    | Enforced                               |
| ---------------------------------------------------------------------------------------------------- | -------------------------------------- |
| "Vitest is the runner, and the only one. Jest, Mocha and Jasmine are not alternatives" (bold, twice) | **no**                                 |
| "Coverage thresholds are mandatory in local config and in CI"                                        | **no**                                 |
| "This skill owns coverage enforcement" (line 224)                                                    | **no**                                 |
| The Expo/React Native `jest-expo` exception                                                          | **no**, and it names no rule to follow |
| Threshold numbers appear in two config blocks (lines 56 and 88)                                      | two places, both unchecked             |

### The exception it states is the one `rule-process-tdd` cites wrongly

`rule-process-tdd` says "See `expo` rule", and no such rule exists anywhere. This
skill states the same exception without naming any rule. The mobile plan owns
`mobile-test-runner`; this leaf should point at it, and this plan adds the rule
that makes a stated exception name its owner.

### One claim the repository itself contradicts

The body says thresholds are "verified in CI". The `skills` suite - the one whose
globs cover skill-local tests - is **not included in `all`**, and `all` is what CI
runs (measured in the `rule-frontend-workers` plan). For tests, that is the same
class of mistake as a rule with no fixture: a claim with nothing behind it.

## The six rules

| id                                 | Rejects                                                                 | Reads                       | Tier | Today                      |
| ---------------------------------- | ----------------------------------------------------------------------- | --------------------------- | ---- | -------------------------- |
| `testing-single-runner`            | `jest`, `mocha` or `jasmine` in a config that is not the Expo exception | `code` + `context.fileName` | B    | n/a: no rules exist        |
| `testing-expo-exception-linked`    | The Expo exception stated without naming the rule that owns it          | `code`                      | B    | **red**: names no rule     |
| `testing-coverage-thresholds`      | A `vitest.config` with no threshold block                               | `code` + `context.fileName` | B    | n/a                        |
| `testing-thresholds-single-source` | The numbers restated outside the config section                         | `code`                      | B    | **red**: two config blocks |
| `testing-owner-named`              | A delegated section naming no owner                                     | `code`                      | B    | partially red              |
| `testing-no-stale-skill-id`        | A `rule-mcp-...` id with no skill directory                             | `code` + `context.fileList` | B    | clean                      |

## Phase 0 - Decisions

- [x] ADR (area): the devops family shape. Testing owns the runner and coverage;
      observability owns SLOs and telemetry; docker owns the image contract;
      deploy-preview owns the preview pipeline; the router owns the two secret
      rules it already carries (already covered by ADR 327: it names
      `rule-devops-testing` owns runners, mocking and coverage gates; no
      amendment needed).
- [x] ADR (area): the rule design, Tier B, dual detection (ADR 328; no amendment needed).

## Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/devops-testing/`: `clean/`, `second-runner/`,
      `unlinked-exception/`, `no-thresholds/`, `restated-numbers/`, each with a
      one-line `README.md`.
- [x] Six `CORPUS` pairs bound to `rule-devops-testing`.
- [x] Suites written and watched to fail with "rule not found".

## Phase 2 - The rules

- [x] `skills/rule-devops-testing/guardrails/`: six rule files plus `index.js`.
- [x] `guardrails:` frontmatter, ids equal to the exports.
- [x] Green the Phase 1 suites.

## Phase 3 - Fix the claims

- [x] The Expo exception names `mobile-test-runner`, the rule `rule-process-tdd`
      should also have cited.
- [x] The threshold numbers live once; the second block points at the first.
- [x] The "verified in CI" sentence either becomes true (the `skills` suite joins
      `all`, per the workers plan) or stops claiming it.

## Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-devops-testing/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] Catalog scan with the six rules.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

## Retained area guardrail backlog

ADR 128 proposed this rule set before ADR 166 moved area work into skill plans.
This plan owns: `test-coverage-thresholds`, `test-no-focused`, `test-no-fixed-sleep`, `test-setup-required`.

The fixtures-first, implementation, and verification phases above include these
rules. They remain planned until those phase checkboxes close.

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Fix the claims       | `T7-author` | `qwen3.8-max`             | skill bodies and references    |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Verification gates

```bash
node --import ./scripts/alias-hook.mjs --test skills/rule-devops-testing/guardrails/
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_corpus.test.mjs
node --import ./scripts/alias-hook.mjs --test packages/mcp/core/skills/__tests__/_routing-corpus.test.mjs
pnpm census && pnpm census:check
pnpm lint
```

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-devops` (HARD)

Shared files: tests/fixtures/guardrail-corpus.mjs, tests/fixtures/census.json, docs/adr/ADR.md

## Open notes

- Phase 0 complete without a new ADR: ADR 327 already names
  `rule-devops-testing` as owner of runners, mocking and coverage gates (and
  the family shape for observability/docker/deploy-preview/router secret rules);
  ADR 328 already fixes the Tier B dual-detection rule design. This leaf adds
  no new area decision.
- Owner decision on the retained backlog: implement all four backlog ids as
  named Tier B rules (`test-coverage-thresholds`, `test-no-focused`,
  `test-no-fixed-sleep`, `test-setup-required`) accepting that two restate
  behaviour owned elsewhere — `test-coverage-thresholds` overlaps core
  `testing-coverage-thresholds`, and `test-no-focused` overlaps
  `rule-process-tdd`'s shipped `tdd-no-focused-test`. Overlaps recorded here;
  no silent deduplication. Total ten rules: six core
  (`testing-single-runner`, `testing-expo-exception-linked`,
  `testing-coverage-thresholds`, `testing-thresholds-single-source`,
  `testing-owner-named`, `testing-no-stale-skill-id`) plus four backlog.
- Re-measured state: body 365 lines (plan says 366), one file, no
  `guardrails/` or `references/`. The `skills` suite joined `all` earlier in
  `d86af117` (workers Phase 3), so Phase 3's "verified in CI" claim may already
  be true; check when Phase 3 is reached.
- Phase 4 complete: testing guardrail suite 20/20 (ten rule suites);
  corpus/routing/router-child 11/11 (routing 80/101 and 98/101); catalog scan
  with all ten testing rules 0 findings (leaf 0, catalog 0); census current,
  lint exit 0 and `node --check` ok; no `typecheck` script exists. Stage 6
  closes with this leaf.
- Phase 3 complete: `rule-devops-testing` Expo exception names
  `mobile-test-runner` (also added to `rule-process-tdd` runner rule); Frontend
  config, threshold table and Step 1 now point at the Backend / AI Agent
  thresholds as single source; "verified in CI" sentence states the real wiring
  (`skills` suite in `all`, `.github/workflows/ci.yml`). Testing leaf scan 0
  findings, catalog 0.
- Phase 2 complete: ten Tier B advisory rules under
  `skills/rule-devops-testing/guardrails/` (core:
  `testing-single-runner`, `testing-expo-exception-linked`,
  `testing-coverage-thresholds`, `testing-thresholds-single-source`,
  `testing-owner-named`, `testing-no-stale-skill-id` catalog-wide; backlog:
  `test-coverage-thresholds`, `test-no-focused`, `test-no-fixed-sleep`,
  `test-setup-required`) with `_testing-source.js` helper, `index.js` and
  matching frontmatter; the two overlaps are named in rule comments
  (`test-coverage-thresholds` → `testing-coverage-thresholds`;
  `test-no-focused` → `tdd-no-focused-test`); corpus all ten 1.00/1.00; no
  promotion step. Catalog scan: testing leaf 2 findings
  (`testing-expo-exception-linked`, `testing-thresholds-single-source`), both
  Phase 3 fixes; all other rules 0. Census 347 rules in 61 skill directories.
- Phase 1 complete: eleven fixture trees under
  `scripts/__tests__/fixtures/devops-testing/` (`clean`, `second-runner`,
  `unlinked-exception`, `no-thresholds`, `restated-numbers`, `unnamed-owner`,
  `stale-skill-id`, `zero-thresholds`, `focused-test`, `fixed-sleep`,
  `missing-setup`); `devops-testing-corpus.mjs` with ten CORPUS pairs (twenty
  entries); ten red suites failing `rule not found`.
- Path corrections: fixture trees live under
  `scripts/__tests__/fixtures/devops-testing/`; shared pairs live in
  `devops-testing-corpus.mjs` spread into the scores fixture, not the ratcheted
  `guardrail-corpus.mjs`; verification gates use `packages/mcp/core/...`.
- The gap between citation and enforcement is the widest in the catalog here:
  five plans defer to this skill, and none of its five claims is checked. That
  is the same shape as `rule-platform-auth` having no door, mirrored.
- `testing-single-runner` is the rule a reader would most expect to exist
  already, because the body says the policy twice in bold. Bold is not a rule.
- The CI claim is a repository-level truth, not a skill-level one: fixing it
  means running the suite, not editing the sentence. The skill should say which
  suite runs and let the reader check.
