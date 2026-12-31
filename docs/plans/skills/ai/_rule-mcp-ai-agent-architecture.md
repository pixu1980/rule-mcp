# rule-ai-agent-architecture - plan

Status: `done`
Notes: Phase 4 verification green; node closed 14/14 (eleven AI rules; leaf 0 findings, catalog 0; promotion record in Phase 3 note). Index row `#83`.

Area: ai, leaf and the area's architectural center. **205 lines**, one file, no
`guardrails/`, **no dispatcher row**, no `inherits:` (it had one until this
morning: a sentence that opened the Purpose by citing the retired
`rule-platform-agent`, removed with ADR 143). Siblings: `rule-ai-prompting`,
`rule-ai-evals`, `rule-ai-context-engineering`, `rule-ai`.

## Evidence base (measured 2026-10-21)

Sections: the model does not call your tool, the harness decides quality, a loop
until a graph earns it, MCP - what the protocol gives and leaves, tool surface
design, agents in the browser, judging an agent framework.

This leaf is where ADR 129's rules belong: every one of its eight is a statement
about agent code - the tool schema, the call timeout, the token cap, output
validation, secrets in a prompt, the generation span, eval presence, MCP token
validation. The decision of 2026-10-21 (ADR 166, P10) put them here rather than in
the router, so the leaf owns the floor and `rule-ai` stays a list. That is the same
model `rule-data` and `rule-backend` use, with the rules one level lower because
this is the leaf that describes the code they check.

## ADR 129's eight rules, owned here

| Tier | Rules                                                                                                                   |
| ---- | ----------------------------------------------------------------------------------------------------------------------- |
| A    | `ai-tool-schema`, `ai-call-timeout`, `ai-max-tokens`, `ai-output-validated`, `ai-no-secrets-in-prompt`, `ai-trace-span` |
| B    | `ai-eval-presence`, `ai-mcp-token-validation`                                                                           |

All eight ship advisory first and are promoted after the corpus gate reports full
precision and recall - ADR 129's own rule, kept as written.

## What this leaf adds on top of ADR 129

| Statement in the body                                                | Rule                      |
| -------------------------------------------------------------------- | ------------------------- |
| A degenerate loop is a design error, not a model error               | `agent-loop-has-exit`     |
| A graph earns its complexity only after a loop fails a measured case | `agent-loop-before-graph` |

Both are checks on the code the leaf describes, and both are the kind of claim a
reviewer argues about: the leaf's answer is in the body and the rule makes it
repeatable.

## The eleven rules

Eight from ADR 129 plus three of its own:

| id                        | Rejects                                                                                      | Tier | Today         |
| ------------------------- | -------------------------------------------------------------------------------------------- | ---- | ------------- |
| `ai-tool-schema`          | A tool declared without a schema the model can be held to                                    | A    | n/a           |
| `ai-call-timeout`         | A model call with no timeout                                                                 | A    | n/a           |
| `ai-max-tokens`           | A generation with no output cap                                                              | A    | n/a           |
| `ai-output-validated`     | Model output used without validation against its schema                                      | A    | n/a           |
| `ai-no-secrets-in-prompt` | A credential or key interpolated into a prompt                                               | A    | n/a           |
| `ai-trace-span`           | A generation with no span emitted                                                            | A    | n/a           |
| `ai-eval-presence`        | An AI feature with no eval                                                                   | B    | n/a           |
| `ai-mcp-token-validation` | An MCP server accepting a token it does not validate                                         | B    | n/a           |
| `agent-loop-has-exit`     | A loop or recursion with no iteration cap and no termination predicate                       | B    | n/a           |
| `agent-loop-before-graph` | A graph or multi-agent orchestration introduced with no measured failure of the simpler loop | B    | n/a           |
| `agent-owner-named`       | A section delegating context, evals, telemetry or the tool surface without naming the owner  | B    | partially red |

## Phases

## Dependency graph

This leaf closes before its area router, which cannot list a child that does not exist.

Depends on: `rule-process-ai` (HARD)

Feeds: `rule-ai` (HARD)

Shared files: scripts/**tests**/fixtures/guardrail-corpus.mjs, scripts/**tests**/fixtures/census.json, docs/adr/ADR.md

### Phase 0 - Decisions

- [x] Implement ADR 129 here: eight `ai-*` rules in
      `skills/rule-ai-agent-architecture/guardrails`, advisory first, each citing
      OWASP / MCP / OpenTelemetry where the ADR says so.
- [x] ADR: the AI family shape, amending 137's placement (rules in the leaf, not
      in the router) and superseding its proposed status.

### Phase 1 - Fixtures first (red)

- [x] `tests/fixtures/ai-agent-architecture/`: `clean/`, `tool-without-schema/`,
      `unbounded-generation/`, `unvalidated-output/`, `secret-in-prompt/`,
      `unbounded-loop/`, `graph-without-measurement/`, `unnamed-owner/`, each with
      a one-line `README.md`.
- [x] Eleven `CORPUS` pairs bound to `rule-ai-agent-architecture`, eight of them
      for ADR 129's rules.
- [x] Suites written and watched to fail with "rule not found".

### Phase 2 - The rules

- [x] `skills/rule-ai-agent-architecture/guardrails/`: eleven rule files plus
      `index.js`.
- [x] `guardrails:` frontmatter lists them all, equal to the exports.
- [x] Green the Phase 1 suites.

### Phase 3 - Door and neighbors

- [x] `rule-mcp` dispatcher row.
- [x] The browser-agent section points at `rule-platform-web` for the delivery
      contract, which owns it; the tool-surface argument stays here.
- [x] The telemetry assumption in "judging an agent framework" links
      `rule-devops-observability`.

### Phase 4 - Verification

- [x] `node --import ./scripts/alias-hook.mjs --test skills/rule-ai-agent-architecture/guardrails/`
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

- Phase 4 complete: AI agent architecture guardrail suite 22/22;
  corpus/routing/router-child 11/11 (routing exact 79/101 / 78%, top-or-
  alternative 98/101 / 97%); AI leaf 0 findings and catalog 0 for the eleven
  rules; census current, lint exit 0 and `node --check` ok; no `typecheck`
  script exists.
- Phase 3 complete: `rule-mcp` dispatcher row added; browser-agent section
  points at `rule-platform-web` for delivery/web contract while keeping the
  tool-surface argument; Judging an agent framework links `rule-ai-evals` and
  `rule-devops-observability` for evaluation/telemetry (`agent-owner-named`
  cleared; leaf 0 findings, catalog 0).
- Promotion record (explicit): the corpus gate output after Phase 2 was
  1.00 precision / 1.00 recall for all eleven rules (bad 1 / good 1 each), so
  the ADR 129 promotion condition is met. **ADR 129's eight rules are
  promoted** — six Tier A `ai-tool-schema`, `ai-call-timeout`,
  `ai-max-tokens`, `ai-output-validated`, `ai-no-secrets-in-prompt`,
  `ai-trace-span` and two Tier B `ai-eval-presence`,
  `ai-mcp-token-validation` — citing that 1.00/1.00 corpus gate output. The
  three leaf additions `agent-loop-has-exit`, `agent-loop-before-graph`,
  `agent-owner-named` **stay advisory Tier B without promotion**. No rule
  file behavior was changed for the promotion step; the record is kept here so
  the reason is visible.
- Phase 2 complete: eleven Tier B/advisory rules in
  `skills/rule-ai-agent-architecture/guardrails/`: six Tier A from ADR 129
  (`ai-tool-schema`, `ai-call-timeout`, `ai-max-tokens`,
  `ai-output-validated`, `ai-no-secrets-in-prompt`, `ai-trace-span`), two
  Tier B from ADR 129 (`ai-eval-presence`, `ai-mcp-token-validation`) and
  three leaf additions (`agent-loop-has-exit`, `agent-loop-before-graph`,
  `agent-owner-named`); `frontmatter` guardrails list equals the eleven
  exports; helper `_ai-agent-source.js`; source citations in rule descriptions
  (OWASP Top 10 LLM, MCP Security Best Practices, NIST AI RMF, OpenTelemetry
  GenAI). All eleven remain advisory; no Tier A promotion performed in this
  phase. Corpus gate output reported: 100% precision / 100% recall for all
  eleven on the labeled corpus. Catalog scan: AI leaf 2 sections
  `agent-owner-named` (`Agents in the browser: an application as a tool
surface`, `Judging an agent framework`); all other skills 0. Owner findings
  are Phase 3 targets.
- Phase 1 complete: fixture trees `clean/`, `tool-without-schema/`,
  `missing-call-timeout/`, `unbounded-generation/`, `unvalidated-output/`,
  `secret-in-prompt/`, `missing-trace-span/`, `missing-eval/`,
  `mcp-token-unvalidated/`, `unbounded-loop/`, `graph-without-measurement/`,
  `unnamed-owner/` under `scripts/__tests__/fixtures/ai-agent-architecture/`
  with one-line READMEs; eleven `CORPUS` pairs in
  `scripts/__tests__/fixtures/ai-agent-architecture-corpus.mjs` for six Tier A
  and five Tier B ids, spread into `_scores.fixture.mjs`; eleven red suites
  fail `rule not found` (tests 11, fail 11) and `_accuracy` reports the eleven
  ids invented/missed until Phase 2. Inherited area rules: leaf has no
  `inherits` per ADR 344 (no duplicate fixtures).
- Phase 0 complete: ADR 344 supersedes ADR 130's rules-in-`rule-ai` placement
  per ADR 166 P10 — `rule-ai` stays the router, `rule-ai-agent-architecture`
  owns the eleven-rule family: six Tier A (`ai-tool-schema`,
  `ai-call-timeout`, `ai-max-tokens`, `ai-output-validated`,
  `ai-no-secrets-in-prompt`, `ai-trace-span`), five Tier B (`ai-eval-presence`,
  `ai-mcp-token-validation`, `agent-loop-has-exit`,
  `agent-loop-before-graph`, `agent-owner-named`). ADR 129's eight rules cite
  OWASP Top 10 for LLM Applications, MCP Security Best Practices, NIST AI RMF
  and OpenTelemetry GenAI; all eleven ship advisory first, Tier A promotes only
  after the corpus gate reports 100% precision and recall, report before any
  promotion and stop if below 100. The plan's reference to ADR 137/proposed is
  stale: ADR 137 is the README move; the placement authority is ADR 130 as
  amended by ADR 166 P10 and ADR 130 is accepted. Phase 3 adds dispatcher row,
  points browser-agent at `rule-platform-web`, and links
  `rule-devops-observability` in the telemetry assumption. Fixture paths
  corrected to `scripts/__tests__/fixtures/ai-agent-architecture/` and corpus
  `ai-agent-architecture-corpus.mjs`; suites under `packages/mcp/core`.
- "The harness is the product" is the single most useful sentence in the AI area,
  and the eight rules ADR 129 proposes are its operational form. Nothing here
  needs rewriting; it needs a floor.
- ADR 143 removed the scaffolding skill this leaf used to point at. The sentence
  was rewritten rather than left dangling, which is the tombstone rule working on
  prose rather than on a link.
- `agent-loop-has-exit` is the rule with the best false-positive story: every
  legitimate loop has an exit, so a hit is almost always a real unbounded loop.
