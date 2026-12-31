# 353: The process router table and Quick Selection are generated from one listing

- **Date**: 2026-12-26
- **Status**: accepted
- **Tags**: process, router, census, generator, routing, skills, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`skills/rule-process/SKILL.md` is the area router for the process skills and
the place where the intentionally shared router checks and the route-table
generator live. Re-measured 2026-12-26: the table already lists all nine
`rule-process-*` children plus the two tool rows (`rule_tool_compress`,
`rule_tool_handoff`), the Quick Selection covers all nine children, and
`ROUTER_GAPS` is `{}` with no `rule-process` entry. Two pieces are still
missing: no census section renders the table or Quick Selection from the
listing, and the dispatcher `skills/rule/SKILL.md` no longer has a skill table
(its See also list holds 17 skill links), so the plan's 2026-10-21 row counts
are stale. The plan's Phase 3 still asks for one generated source.

## Decision

The process router's route table and Quick Selection come from one directory
listing:

- **Generated route table.** A census section renders a Markdown table from
  `skills/rule-process-*` (link, tool name via `toolOf`, frameworks from
  frontmatter, purpose from the skill heading suffix) between
  `<!-- census:begin:route-table -->` and the matching end marker in
  `skills/rule-process/SKILL.md`; editorial prose stays outside the block.
- **Generated Quick Selection.** The Quick Selection block derives from the
  same rows, one line per skill, with explicit ordering carried in the route
  data rather than alphabetical order; a missing or stale block fails
  `pnpm census:check`.
- **Purpose headings fixed in the children.** The two headings the generator
  would carry as wrong purpose text are fixed at their owners:
  `rule-process-readme` and `rule-process-tdd`.
- **Dispatcher.** The same generator shape can write the dispatcher table; the
  dispatcher's stale row count is re-measured when Phase 4 runs (the current
  file has no table, so the plan's "22 missing rows" is stale evidence).
- **Gaps empty.** `scripts/data/router-gaps.data.mjs` stays `{}`; the router
  coverage test continues to compare the generated table with directories.

## Consequences

The process router table and Quick Selection can no longer drift apart, and
the generator becomes the implementation the deferred other-router phase can
reuse. The generated markers are checked by `census:check` on every pre-commit
run.

## What would end this

The owner rejects generated router tables and returns the table to hand
editing, or moves the generator into another package.

## Alternatives Considered

1. Keep the table hand-written and rely on `router-child-listed` (rejected:
   the plan's central argument is one generated source).
2. Generate only the table and leave Quick Selection hand-written (rejected:
   the two surfaces already drifted once in the other routers).
3. Move the generator to `rule-process` consumer phase 5 (rejected: process is
   the first consumer and the shared implementation home).
