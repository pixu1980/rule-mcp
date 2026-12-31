# 354: Process router owns six shared Tier B router rules

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: process, router, guardrails, routing, registry, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The `rule-process` router plan introduces the shared router checks the other
area routers reuse in deferred Phase 5. Re-measured 2026-12-26, the plan's
2026-10-21 red list is mostly stale: the router table already lists all nine
children and Quick Selection reaches all nine, `ROUTER_GAPS` is empty, the
table's tool names (`rule_tool_compress`, `rule_tool_handoff`) exist in the
registry snapshot, and the dispatcher has no hand-written table with
`rule_tool_toolchain` rows today. The one literal placeholder form
`rule_tool_<skill>` appears in two styleguide leaves, not in a router table.
The still-real measured overlap is the tag set: `rule-process` and its leaves
share `process`, `adr`, `code-review`, `documentation`, and `methodology`
(also on `rule-method`).

## Decision

`rule-process` owns six shared Tier B advisory router rules, no promotion:

- **The six ids.** `router-dead-link`, `router-tool-name`,
  `router-child-listed`, `router-quick-selection`, `router-no-stale-name`,
  `router-tag-single-owner`. They are the reference implementations for the
  deferred other-router promotion in Phase 5.
- **Detection.** Dual detection: Markdown table/section parsing for links,
  rows and Quick Selection, plus injected `fileList` and the tool registry
  snapshot (`context.toolNames`, sourced from the tool-surface fixture rather
  than starting the MCP server inside a rule).
- **Placeholder-tolerant tool names.** `router-tool-name` accepts the literal
  `rule_tool_<skill>` placeholder form and validates concrete
  `rule_tool_<name>` tokens against the registry; the placeholder never fails
  as an unknown tool.
- **Tag single owner.** `router-tag-single-owner` flags `methodology` while
  both `rule-process` and `rule-method` claim it; Phase 4 removes it from the
  router so `rule-method` owns it. The same-area overlaps (`process`, `adr`,
  `code-review`, `documentation`) are recorded for Phase 4 and may be trimmed
  there without weakening router routing.
- **Fixtures and corpus.** Fixture trees live under
  `scripts/__tests__/fixtures/process-router/`; corpus pairs live in
  `scripts/__tests__/fixtures/process-router-corpus.mjs`, not the ratcheted
  `guardrail-corpus.mjs`; the plan's `tests/fixtures/...` and `src/core/...`
  paths are stale.

## Consequences

The process router gets the first complete implementation of the shared router
rules, with a registry injection and placeholder-tolerant tool-name check the
other routers can promote later. The six rules stay Tier B advisory; no
promotion step exists.

## What would end this

The owner moves the shared router rules out of `rule-process` or promotes a
Tier B rule to blocking.

## Alternatives Considered

1. Keep the rules in the other routers only (rejected: Phase 5 needs one
   reference implementation for the shared checks).
2. Start the MCP server inside the rule to read the registry (rejected:
   deterministic rules use the injected tool-surface snapshot).
3. Treat `rule_tool_<skill>` as an unknown tool (rejected: it is the documented
   placeholder form in the styleguide leaves).
