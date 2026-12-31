# rule-ai-prompting - plan

Status: `done`
Notes: Phase 4 verification green; node closed 15/15 (four prompt rules; leaf 0 findings, catalog 0; no inherits). Index row `#80`.

Area: ai, leaf. **159 lines**, one file, no `guardrails/`, **no dispatcher row**
(zero occurrences in `rule/SKILL.md`), and no `inherits:` line. Siblings:
`rule-ai-evals`, `rule-ai-context-engineering`, `rule-ai-agent-architecture`, and
`rule-ai` (the router).

## Evidence base (measured 2026-10-21)

Sections: purpose, what a prompt actually needs, context engineering beats prompt
tricks, the mistakes that cost the most, learning mode for juniors, where to use
AI heavily, reviewing what comes back, when to stop prompting.

The writing is the strongest in the catalog and it is the only skill that admits
a boundary of principle: **"no code in, no code out"** in learning mode, so the
agent teaches instead of replacing the thinking.

None of it is enforced, and the area has no floor at all: ADR 129 (proposed,
2026-10-17) records that **five rule-ai skills exist and none owns a guardrail,
none declares `inherits`**. That ADR is the spine of this plan and of the four
that follow it; the eight rules it lists live in the router and reach the leaves
through inheritance.

## What this leaf adds on top of ADR 129

The router's eight `ai-*` rules are about agent code. This leaf is about the
prompt, and it owns three things ADR 129 does not name:

| Statement in the body                     | Rule                          |
| ----------------------------------------- | ----------------------------- |
| Point at files instead of pasting them    | `ai-prompt-points-not-pastes` |
| In learning mode, no code in, no code out | `ai-prompt-teaching-no-code`  |
| Review what comes back before it lands    | `ai-prompt-output-reviewed`   |

## The four rules

| id                            | Rejects                                                                   | Tier | Today         |
| ----------------------------- | ------------------------------------------------------------------------- | ---- | ------------- |
| `ai-prompt-points-not-pastes` | A prompt that pastes a whole file where a path would do                   | B    | n/a           |
| `ai-prompt-teaching-no-code`  | A teaching-mode answer that writes the solution instead of the next step  | B    | n/a           |
| `ai-prompt-output-reviewed`   | Generated code merged with no review step named                           | B    | n/a           |
| `ai-prompt-owner-named`       | A section delegating context, evals or lifecycle without naming the owner | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-ai` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] ADR 345/344 correction: the eight `ai-*` floor rules live in
      `rule-ai-agent-architecture` (not `rule-ai/guardrails`), advisory first,
      citing OWASP / MCP / OpenTelemetry where ADR 129 says so; this leaf does
      not re-implement them.
- [x] Answer ADR 129's open question: **no child declares `inherits: [rule-ai]`**
      (ADR 345). This leaf links `rule-ai-agent-architecture` as floor owner
      and declares NO `inherits:` frontmatter.
- [x] ADR 344/345 settle the AI family shape and replace the proposed status
      of ADR 137. Note: ADR 137 is the README move; the authority is ADR 130 as
      amended by ADR 166 P10.

### Phase 1 - Fixtures first (red)

- [x] `scripts/__tests__/fixtures/ai-prompting/`: `clean/`, `pasted-file/`,
      `teaching-code/`, `unreviewed-merge/`, each with a one-line `README.md`.
- [x] Four `CORPUS` pairs in `scripts/__tests__/fixtures/ai-prompting-corpus.mjs` bound to `rule-ai-prompting`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-ai-prompting/guardrails/`: four rule files plus `index.js`
      and helper.
- [x] `guardrails:` frontmatter lists four ids equal to exports; NO `inherits:`
      line (ADR 345; links `rule-ai-agent-architecture` as floor owner).
- [x] Green the Phase 1 suites.

### Phase 3 - Door and cross-links

- [x] `rule-mcp` dispatcher row: the leaf has none today.
- [x] The context-engineering section points at `rule-ai-context-engineering`
      instead of summarizing it.
- [x] The review section points at `rule-process-code-review`.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-ai-prompting/guardrails/ packages/mcp/core/guardrails/__tests__/_accuracy.test.mjs`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites in `packages/mcp/core/skills/__tests__/`.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, no typecheck script (use `node --check`).

## Model assignment

Classes and evidence: section 14 of `docs/plans/plan-of-plans.md`.

| Step                           | Class       | Model                     | Why                            |
| ------------------------------ | ----------- | ------------------------- | ------------------------------ |
| Phase 0 - Decisions            | `T1-plan`   | `gemini-4-argon` (high)   | planning and prose that argues |
| Phase 1 - Fixtures first (red) | `T4-tests`  | `deepseek-v4.1-flash`     | test writing at the cheap end  |
| Phase 2 - The rules            | `T3-rules`  | `kimi-k2.7-code`          | small deterministic code       |
| Phase 3 - Door and cross-links | `T5-bulk`   | `minimax-m3.1-flash`      | mechanical edits at scale      |
| Phase 4 - Verification         | `T8-verify` | `gemini-3.8-flash` (high) | fast verification loops        |

Plan default: `T3-rules` - `kimi-k2.7-code`. Fallback: `step-5-preview` for authoring, `glm-5.3-flash` for bulk edits.

## Open notes

- Phase 4 complete: prompting guardrail suite 12/12; corpus/routing/router-child
  11/11 (routing exact 79/101 / 78%, top-or-alternative 98/101 / 97%);
  prompting leaf 0 findings and catalog 0 for the four rules; no `inherits`
  line; census current, lint exit 0 and `node --check` ok; no `typecheck` script.
- Phase 3 complete: `rule-mcp` dispatcher row added; context-engineering
  section defers to `rule-ai-context-engineering` instead of summarizing;
  review section links `rule-process-code-review`; `When to stop prompting`
  names `rule-process-ai` and `rule-ai-context-engineering` (owner finding
  cleared); leaf 0 findings, catalog 0; no `inherits` line.
- Phase 2 complete: four Tier B rules in
  `skills/rule-ai-prompting/guardrails/` (`ai-prompt-points-not-pastes`,
  `ai-prompt-teaching-no-code`, `ai-prompt-output-reviewed`,
  `ai-prompt-owner-named`) with `_ai-prompting-source.js`, `index.js` and
  frontmatter listing four ids equal to exports with NO `inherits` line per
  ADR 345; corpus all four 1.00/1.00; all Tier B advisory, no promotion step.
  Catalog scan: leaf 1 section `ai-prompt-owner-named` (`When to stop
prompting`); all other skills 0 findings. Phase 3 clears it.
- Phase 1 complete: five fixture trees under
  `scripts/__tests__/fixtures/ai-prompting/` (`clean`, `pasted-file`,
  `teaching-code`, `unreviewed-merge`, `unnamed-owner`), four corpus pairs in
  `ai-prompting-corpus.mjs` spread into `_scores.fixture.mjs`, four red suites
  under `skills/rule-ai-prompting/guardrails/__tests__/` failing
  "rule not found"; no `inherits` line.
- Phase 0 complete: ADR 345 correction applied (the eight `ai-*` floor rules
  live in `rule-ai-agent-architecture`, not `rule-ai/guardrails`; this leaf
  links the floor owner and declares NO `inherits`); ADR 344/345 family shape
  pointers recorded (ADR 137 is the README move, authority ADR 130 as amended
  by ADR 166 P10); gate paths corrected to `scripts/__tests__/fixtures/`,
  `ai-prompting-corpus.mjs` and `packages/mcp/core`; frontmatter box points at
  four ids equal to exports and no `inherits`. Four Tier B advisory rules
  `ai-prompt-points-not-pastes`, `ai-prompt-teaching-no-code`,
  `ai-prompt-output-reviewed`, `ai-prompt-owner-named`; no promotion step.
- This is the one skill in the catalog whose subject is how to talk to the agent
  reading it. That makes its rules unusually easy to violate in the same session,
  which is an argument for them being advisory rather than blocking.
- The learning-mode rule is the only place the catalog states a boundary of
  principle rather than a technique, and it deserves to survive the trim budget
  of every future edit.
