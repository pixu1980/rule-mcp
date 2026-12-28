# rule-ai-context-engineering - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (four context rules; leaf 0 findings, catalog 0; no inherits). Index row `#82`.

Area: ai, leaf. **195 lines**, one file, no `guardrails/`, **no dispatcher row**,
no `inherits:`. Siblings: `rule-ai-prompting`, `rule-ai-evals`,
`rule-ai-agent-architecture`, `rule-ai`.

## Evidence base (measured 2026-10-21)

Sections: context is a budget not a bucket, less context beats more, the levels of
delegation, retrieval over recall, compaction and handoff and starting fresh,
techniques that survive contact, what actually consumes a usage limit.

The last section is the one no other skill in the catalog has: it explains what a
usage limit actually spends, which turns a vague cost discussion into an
operational one.

ADR 129 does not cover this leaf, and the area's eight rules are about code. The
gap is real: every statement here is a budget decision, and a budget with no
number in it is a preference.

## The four rules

| id                                | Rejects                                                                            | Tier | Today         |
| --------------------------------- | ---------------------------------------------------------------------------------- | ---- | ------------- |
| `context-budget-stated`           | A delegation decision with no window or token budget named                         | B    | n/a           |
| `context-retrieval-over-paste`    | Whole files pasted where a path and a range would do                               | B    | n/a           |
| `context-compaction-at-threshold` | A long session with no compaction or handoff point defined                         | B    | n/a           |
| `context-owner-named`             | A section delegating prompting, evals or the handoff tool without naming the owner | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-ai` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] Implement ADR 129 for the area floor: no `inherits` line on this leaf
      (owner decision OPTION 1, ADR 345); link `rule-ai-agent-architecture` as
      the floor owner and let `router-ai-floor-reachable` keep the link alive.
- [x] ADR: the AI family shape and the inheritance decision (ADR 345).

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/ai-context-engineering/`: `clean/`, `no-budget/`,
      `pasted-files/`, `no-compaction-point/`, each with a one-line `README.md`.
- [x] Four `CORPUS` pairs bound to `rule-ai-context-engineering`.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-ai-context-engineering/guardrails/`: four rule files plus
      `index.js`.
- [x] `guardrails:` frontmatter lists the four rules; no `inherits` line
      (ADR 345; `rule-ai` owns no guardrails to inherit).
- [x] Green the Phase 1 suites.

### Phase 3 - Door and neighbors

- [x] `rule-mcp` dispatcher row.
- [x] The handoff section names `rule_tool_handoff` and `rule-process-ai`, which
      own the artifact; the compaction advice stays here.
- [x] Cross-link from `rule-ai-prompting` instead of duplicating the budget idea.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-ai-context-engineering/guardrails/`
- [x] `_corpus`, `_routing-corpus`, `_router-child-coverage` suites.
- [x] `pnpm census && pnpm census:check`, `pnpm lint`, typecheck.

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

- Phase 4 complete: Context engineering guardrail suite 12/12;
  corpus/routing/router-child 11/11 (routing exact 79/101 / 78%, top-or-
  alternative 98/101 / 97%); context leaf 0 findings and catalog 0 for the
  four rules; no `inherits` line; census current, lint exit 0 and
  `node --check` ok; no `typecheck` script exists.
- Phase 3 complete: `rule-mcp` dispatcher row added; handoff section names
  `rule_tool_handoff` and `rule-process-ai` as artifact owners while compaction
  advice stays here (`context-owner-named` cleared); `rule-ai-prompting`
  cross-links `rule-ai-context-engineering` for the budget rules instead of
  restating them; context leaf 0 findings, catalog 0; no `inherits` line
  introduced.
- Phase 2 complete: four Tier B rules in
  `skills/rule-ai-context-engineering/guardrails/` (`context-budget-stated`,
  `context-retrieval-over-paste`, `context-compaction-at-threshold`,
  `context-owner-named`) with `_ai-context-source.js`, `index.js` and
  frontmatter listing four ids equal to the exports, with **no `inherits`
  line** per ADR 345; no ADR 129 floor copied or inherited; corpus all four
  1.00/1.00; all Tier B advisory, no promotion step. Catalog scan: context
  leaf 1 section `context-owner-named` (`Compaction, handoff, and starting
fresh` names only `rule_tool_handoff`, missing the owning skill
  `rule-process-ai`); all other skills 0 findings. Owner finding is a Phase 3
  target.
- Phase 1 complete: fixture trees `clean/`, `no-budget/`, `pasted-files/`,
  `no-compaction-point/`, `unnamed-owner/` under
  `scripts/__tests__/fixtures/ai-context-engineering/` with one-line READMEs;
  four `CORPUS` pairs in `scripts/__tests__/fixtures/ai-context-engineering-corpus.mjs`
  spread into `_scores.fixture.mjs`; four red suites fail `rule not found`
  (tests 4, fail 4) and `_accuracy` reports the four ids invented/missed until
  Phase 2; no `inherits` line.
- Phase 0 complete: ADR 345 adopts ADR 344 and records owner decision OPTION
  1 — this leaf declares no `inherits` line (`rule-ai` owns no guardrails to
  inherit); it links `rule-ai-agent-architecture` as the floor owner for the
  ADR 129/344 rules, and `router-ai-floor-reachable` (rule-ai plan) keeps the
  link alive. Four Tier B advisory rules with dual detection and no promotion
  belong to this leaf: `context-budget-stated`, `context-retrieval-over-paste`,
  `context-compaction-at-threshold`, `context-owner-named`; the ADR 129 floor
  is neither copied nor inherited here. Correction owed: the
  `rule-ai-evals` and `rule-ai-prompting` plans must remove their
  `inherits` instruction and link the floor owner when their nodes open.
  Phase 3 adds dispatcher row, has handoff name `rule_tool_handoff` and
  `rule-process-ai` (compaction advice stays here), and gets the
  `rule-ai-prompting` cross-link. Fixture paths corrected to
  `scripts/__tests__/fixtures/ai-context-engineering/` and corpus
  `ai-context-engineering-corpus.mjs`; suites under `packages/mcp/core`.
- "Context is a budget, not a bucket" is the thesis of the whole area stated in
  six words. The rule set exists to stop the sentence from being decorative.
- The usage-limit section is time-sensitive in a way the rest is not: model
  limits change quarterly. It is the one section that deserves a review date when
  the frontmatter gains one (`rule-platform-auth` plans that mechanism).
