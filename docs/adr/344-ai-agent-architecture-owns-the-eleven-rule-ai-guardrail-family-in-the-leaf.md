# 344: AI agent architecture owns the eleven-rule AI guardrail family in the leaf

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: ai, agents, guardrails, family, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

Stage 9 opens the AI area with `rule-ai-agent-architecture`, a 205-line
architectural center with no guardrails or dispatcher row. ADR 129 proposed a
source-cited backend family and set the advisory-first promotion rule; ADR 130
gave the AI area its first source-cited family, placing eight rules in
`rule-ai/guardrails`; ADR 166 P10 later moved those eight rules to
`rule-ai-agent-architecture`, the leaf that consumes them, because every AI
plan follows the same rules-in-the-leaf model as data and backend. The plan
also adds three leaf-specific rules (loop exit, graph earned by a measured
failure, owner named), bringing the family to eleven, and asks Phase 3 to
point the browser-agent section at `rule-platform-web` and the telemetry
assumption at `rule-devops-observability`.

_Plan reference correction_: the plan cites ADR 137 for the placement and calls
it proposed; ADR 137 is the README move. The AI placement authority is ADR 130
(rules in the AI family) as amended by ADR 166 P10 (rules live in
`rule-ai-agent-architecture`), and ADR 130 is already accepted. This ADR
supersedes ADR 130's rules-in-`rule-ai` placement and records the eleven-rule
design.

## Decision

The AI family has one shape:

- **Router routes, leaf owns the rules.** `rule-ai` stays the umbrella/router
  that describes the area and routes requests; `rule-ai-agent-architecture` is
  the architectural center and owns the guardrail family. The other AI leaves
  (`rule-ai-prompting`, `rule-ai-evals`, `rule-ai-context-engineering`) remain
  narrative until their own plans; no new inherits graph is introduced here.
- **Eleven rules.** Six Tier A from ADR 129 (`ai-tool-schema`,
  `ai-call-timeout`, `ai-max-tokens`, `ai-output-validated`,
  `ai-no-secrets-in-prompt`, `ai-trace-span`), two Tier B from ADR 129
  (`ai-eval-presence`, `ai-mcp-token-validation`), and three leaf additions
  (`agent-loop-has-exit`, `agent-loop-before-graph`, `agent-owner-named`).
  Each of the eight ADR 129 rules cites its public source where ADR 129 says
  so: OWASP Top 10 for LLM Applications, MCP Security Best Practices, NIST AI
  RMF and OpenTelemetry GenAI conventions; the three leaf additions check the
  leaf's own statements about loops, graphs and owners.
- **Advisory first, promotion gated by the corpus.** All eleven ship advisory
  first (Tier B-style advisory in the registry until promoted). Per ADR 129, a
  Tier A rule is promoted only after the corpus gate reports 100% precision and
  recall for that rule id; Phase 2 reports the corpus output before any
  promotion and stops to ask if anything is below 100 percent.
- **Contracts and neighbours.** Phase 3 adds the `rule-mcp` dispatcher row; the
  browser-agent section points at `rule-platform-web` for the delivery
  contract while the tool-surface argument stays here; the telemetry assumption
  in "judging an agent framework" links `rule-devops-observability`.
  Fixtures live under `scripts/__tests__/fixtures/ai-agent-architecture/` and
  corpus pairs in `ai-agent-architecture-corpus.mjs`; the plan's
  `tests/fixtures/...` and `src/core/...` paths are stale.

## Consequences

The AI area gets its first deterministic floor at the leaf that explains the
harness model, without moving rules back into the router. The advisory-first
promotion gate stays explicit and measured by the corpus before any Tier A rule
blocks.

## What would end this

The owner moves the rules into `rule-ai` or a shared AI skill, or promotes a
Tier A rule without a 100 percent corpus report.

## Alternatives Considered

1. Keep the eight ADR 129 rules in `rule-ai/guardrails` (rejected: ADR 166 P10
   moves them to the consuming leaf; the router only routes).
2. Promote the Tier A rules on implementation (rejected: ADR 129 requires the
   100 percent corpus gate first).
3. Leave the three leaf additions as prose only (rejected: the loop/graph/owner
   claims are the leaf's own architecture contract and are checkable).
