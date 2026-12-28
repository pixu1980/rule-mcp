# 345: AI child leaves declare no inherits and link the floor owner

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: ai, family, inheritance, skills, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

Three AI child plans — `rule-ai-context-engineering`, `rule-ai-evals` and
`rule-ai-prompting` — say to declare `inherits: [rule-ai]` and implement
ADR 129's floor in the leaf through inheritance. That contradicts ADR 344 and
the `rule-ai` router plan: the floor rules live in
`rule-ai-agent-architecture`, and `rule-ai` owns no guardrails folder at all.
The catalogue facts were put to the owner: `inherits: [rule-X]` exists only
where the router `rule-X` owns guardrails (data 4 area rules / 7 leaves,
backend 6 / 8, devops 4 / 4, toolchain 5 / 4, method 2 / 3); `rule-ai` has no
guardrails folder, like frontend, meta, platform, process, styleguide and ui.
Owner decision: **OPTION 1 — no `inherits` line on the AI child leaves; the
children link `rule-ai-agent-architecture` as the floor owner, and
`router-ai-floor-reachable` keeps that link alive.**

## Decision

`rule-ai-context-engineering` adopts ADR 344 and the owner decision:

- **No inherits line.** This leaf declares no `inherits` key; `rule-ai` owns no
  guardrails to inherit. The leaf links
  [rule-ai-agent-architecture](../rule-ai-agent-architecture/SKILL.md) as the
  floor owner for the ADR 129/344 rules it must follow.
- **Router check.** `router-ai-floor-reachable` (owned by the `rule-ai` plan)
  keeps the child-to-floor link alive.
- **Own rules.** This leaf owns four Tier B advisory rules with dual
  detection, no promotion: `context-budget-stated`,
  `context-retrieval-over-paste`, `context-compaction-at-threshold`,
  `context-owner-named`. The ADR 129 eight-rule floor is not copied or
  inherited here.
- **Corrections owed.** The same `inherits` correction is owed to the
  `rule-ai-evals` and `rule-ai-prompting` plans when their nodes open; their
  notes must remove the `inherits: [rule-ai]` instruction and link the floor
  owner instead.
- **Neighbours.** Phase 3 adds the `rule-mcp` dispatcher row; the handoff
  section names `rule_tool_handoff` and `rule-process-ai` for the artifact
  while compaction advice stays here; `rule-ai-prompting` cross-links here
  instead of duplicating the budget idea.
- **Paths.** Fixtures live under
  `scripts/__tests__/fixtures/ai-context-engineering/` and corpus pairs in
  `ai-context-engineering-corpus.mjs`; the plan's `tests/fixtures/...` and
  `src/core/...` paths are stale.

## Consequences

The AI children follow the same inheritance truth as the rest of the catalog:
only routers with guardrails are inherited, and a child points at the floor
owner by link. The `rule-ai` router check makes the link mandatory rather than
advisory.

## What would end this

`rule-ai` starts owning guardrails, or the owner moves the floor to `rule-ai`.

## Alternatives Considered

1. Declare `inherits: [rule-ai]` on the children (rejected: `rule-ai` owns no
   guardrails; the key would deliver nothing).
2. Copy the eight floor rules into each child (rejected: one floor owner in
   `rule-ai-agent-architecture` per ADR 344).
3. Link without a router check (rejected: `router-ai-floor-reachable` keeps the
   child-to-floor link alive).
