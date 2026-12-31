# 346: AI router owns seven Tier B routing guardrails

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: ai, router, guardrails, routing, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

ADR 344 moved the ADR 129 AI floor rules into
`rule-ai-agent-architecture` and kept `rule-ai` as the umbrella router. ADR
345 decided that AI child leaves declare no `inherits` line and link the floor
owner instead, with `router-ai-floor-reachable` keeping that link alive. The
`rule-ai` router plan asks for the decision and rule design for this routing
layer: six shared router checks plus the one check the AI floor link motivated,
and none of it duplicated from the four AI child plans.

## Decision

`rule-ai` owns seven Tier B advisory guardrails, no promotion:

- **Shared router rules.** `router-dead-link` (relative link resolves to a
  `SKILL.md`), `router-tool-name` (tool name known to the registry),
  `router-child-listed` (every skill under the area has a row),
  `router-quick-selection` (every row is reachable from Quick Selection), and
  `router-no-stale-name` (no reference to a removed skill).
- **Stale package.** `router-no-stale-package` rejects a dependency named in a
  description or detector rule that the catalog does not ship; it is currently
  red on `@rule-mcp/rule-mcp-core`.
- **Floor reachability.** `router-ai-floor-reachable` rejects a child of the
  AI area with no link to the floor owner
  [rule-ai-agent-architecture](../rule-ai-agent-architecture/SKILL.md); it is
  currently red on the four AI children until Phase 4 of the router plan.
- **Detection shared with other areas.** The six router rules use the same
  shared detection as the other area routers; only the floor-reachability rule
  is AI-specific. All seven are Tier B advisory and ship with corpus pairs in
  `scripts/__tests__/fixtures/ai-router-corpus.mjs` and fixtures under
  `scripts/__tests__/fixtures/ai-router/`.
- **No inheritance.** `rule-ai` owns guardrails for its own routing checks, not
  a floor to inherit; per ADR 345 the four children still declare no
  `inherits: [rule-ai]`.

## Consequences

The AI area has a checked router: dead links, unknown tool names, missing
rows, stale names and stale packages fail, and the path to the floor owner
stays mandatory. The catalog gets its last checked area without contradicting
the leaf-owned floor.

## What would end this

The owner moves the router checks into the shared `rule-process` router rules,
or declares `rule-ai` the floor owner and lets children inherit it.

## Alternatives Considered

1. Duplicate the ADR 129 floor in `rule-ai/guardrails` (rejected: ADR 344 and
   ADR 166 P10 keep the floor in `rule-ai-agent-architecture`).
2. Keep the router narrative-only (rejected: the stale package string and the
   unreachable floor are measured failures).
3. Add `router-ai-floor-reachable` to each child (rejected: one router check
   keeps the link alive for all four).
