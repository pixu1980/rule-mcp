# rule-ai-evals - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (four eval rules; leaf 0 findings, catalog 0; no inherits). Index row `#81`.

Area: ai, leaf. **247 lines**, one file, no `guardrails/`, **no dispatcher row**,
no `inherits:`. Siblings: `rule-ai-prompting`, `rule-ai-context-engineering`,
`rule-ai-agent-architecture`, `rule-ai`.

## Evidence base (measured 2026-10-21)

Sections: error analysis first, a review interface pays for itself, reach for code
before reaching for a judge, one judge one failure mode with binary output,
calibrate the judge, correct the aggregate rate, evaluating RAG.

This is the most operationally specific skill in the area. Every section is a
practice with a failure mode attached, and the ordering is deliberate: look at
traces, then build the interface, then write code checks, then a judge, then
calibrate it. Most eval advice starts at the judge.

ADR 129 gives the area an `ai-eval-presence` rule (Tier B). This leaf adds the
three that make an eval worth running.

## The four rules

| id                             | Rejects                                                                                | Tier | Today         |
| ------------------------------ | -------------------------------------------------------------------------------------- | ---- | ------------- |
| `eval-error-analysis-first`    | An eval suite written with no trace review behind it                                   | B    | n/a           |
| `eval-judge-calibrated`        | An LLM judge with no agreement measurement against labels                              | B    | n/a           |
| `eval-binary-per-failure-mode` | A judge scoring several failure modes on one scale                                     | B    | n/a           |
| `eval-owner-named`             | A section delegating the harness, telemetry or review process without naming the owner | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-ai` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR 345/344 correction: the eight `ai-*` floor rules live in
      `rule-ai-agent-architecture` (including `ai-eval-presence`), NOT in
      `rule-ai/guardrails`; this leaf does not re-implement them.
- [x] No `inherits` line: this leaf links `rule-ai-agent-architecture` as floor
      owner and declares NO `inherits:` frontmatter per ADR 345.
- [x] ADR 344/345 settle the AI family shape and supersede the proposed status
      of ADR 137. Note: ADR 137 is the README move; the authority is ADR 130 as
      amended by ADR 166 P10.

### Phase 1 - Fixtures first (red)

- [x] `scripts/__tests__/fixtures/ai-evals/`: `clean/`, `no-error-analysis/`,
      `uncalibrated-judge/`, `multi-mode-scale/`, each with a one-line
      `README.md`.
- [x] Four `CORPUS` pairs in `scripts/__tests__/fixtures/ai-evals-corpus.mjs` bound to `rule-ai-evals`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-ai-evals/guardrails/`: four rule files plus `index.js` and helper.
- [x] `guardrails:` frontmatter lists four ids equal to exports; NO `inherits:`
      line (ADR 345; links `rule-ai-agent-architecture` as floor owner).
- [x] Green the Phase 1 suites.

### Phase 3 - Door and neighbors

- [x] `rule-mcp` dispatcher row.
- [x] The telemetry it assumes points at `rule-devops-observability`, which owns
      spans and cost per session: the two skills describe the same trace from
      different ends and neither links the other.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-ai-evals/guardrails/ packages/mcp/core/guardrails/__tests__/_accuracy.test.mjs`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites in `packages/mcp/core/skills/__tests__/`.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, no typecheck script (use `node --check`).

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Door and neighbors   | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Open notes

- Phase 4 complete: eval guardrail suite 12/12; corpus/routing/router-child
  11/11 (routing exact 79/101 / 78%, top-or-alternative 98/101 / 97%);
  eval leaf 0 findings and catalog 0 for the four rules; no `inherits` line;
  census current, lint exit 0 and `node --check` ok; no `typecheck` script.
- Phase 3 complete: `rule-mcp` dispatcher row added; telemetry links both
  ways with `rule-devops-observability` (evals names it for spans and cost
  per session; observability already points at `rule-ai-evals` in the
  tracing section); both `eval-owner-named` sections now name owners
  (review process -> `rule-process-ai`; CI/telemetry -> `rule-devops-observability`
  and `rule-devops-testing`); leaf 0 findings, catalog 0; no `inherits` line.
- Phase 2 complete: four Tier B rules in `skills/rule-ai-evals/guardrails/`
  (`eval-error-analysis-first`, `eval-judge-calibrated`,
  `eval-binary-per-failure-mode`, `eval-owner-named`) with
  `_ai-evals-source.js`, `index.js` and frontmatter listing four ids equal to
  exports with NO `inherits` line per ADR 345; corpus all four 1.00/1.00;
  all Tier B advisory, no promotion step. Catalog scan: leaf 2 sections
  `eval-owner-named` (`A review interface pays for itself in the first hour`,
  `Evaluate continuously: evals in CI, including for the agent
configuration`); all other skills 0 findings. Phase 3 clears them.
- Phase 1 complete: five fixture trees under `scripts/__tests__/fixtures/ai-evals/`
  (`clean`, `no-error-analysis`, `uncalibrated-judge`, `multi-mode-scale`,
  `unnamed-owner`), four corpus pairs in `ai-evals-corpus.mjs` spread into
  `_scores.fixture.mjs`, four red suites under
  `skills/rule-ai-evals/guardrails/__tests__/` failing "rule not found";
  no `inherits` line.
- Phase 0 complete: ADR 345 correction applied (the eight `ai-*` floor rules
  live in `rule-ai-agent-architecture`, not `rule-ai/guardrails`; this leaf
  links the floor owner and declares NO `inherits`); ADR 344/345 family shape
  pointers recorded (ADR 137 is the README move, authority ADR 130 as amended
  by ADR 166 P10); gate paths corrected to `scripts/__tests__/fixtures/`,
  `ai-evals-corpus.mjs` and `packages/mcp/core`; frontmatter box points at
  four ids equal to exports and no `inherits`. Four Tier B advisory rules
  `eval-error-analysis-first`, `eval-judge-calibrated`,
  `eval-binary-per-failure-mode`, `eval-owner-named`; no promotion step.
- `eval-judge-calibrated` is the rule that separates this leaf from the internet's
  eval advice: an uncalibrated judge measures the judge. It is also the only rule
  here that a reviewer can check by asking one question.
- The ordering in the body (traces, interface, code checks, judge, calibration)
  is the content worth protecting. A trim that keeps the judge and drops the
  error analysis would invert the whole argument.
