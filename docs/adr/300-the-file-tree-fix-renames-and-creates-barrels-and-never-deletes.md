# 300: The file-tree fix renames and creates barrels, and never deletes

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: styleguide, file-tree, guardrails, fix, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The file-tree convention ships a scan and a standalone fixer in `packages/mcp/core/file-tree/`. The fixer can rename an unprefixed component, create a missing barrel and fill an empty barrel. The scan also reports orphan stylesheets, bare component files and nested folders. ADR 114 removed the file-tree modes from `rule_tool_fix`, so the standalone post-process script owns the repair path. An automated fix needs a clear boundary: what it may change without asking, and what needs a person.

## Decision

The file-tree fix may rename an unprefixed component file, create a missing barrel and fill an empty barrel from the components beside it. It never deletes a file, never moves a bare component into a new folder, and never guesses an orphan stylesheet. Deletion and component creation are both plausible repairs for an orphan stylesheet, so the fix reports it and leaves the choice to a person. The standalone script `pnpm post-process:fix` applies these repairs; `pnpm post-process --fix` only previews by default. `rule_tool_fix` stays restricted to deterministic guardrail fixes (ADR 114).

## Consequences

The fix is idempotent: a second run over the same tree changes nothing. Every automated change is a rename or a create, so a person can review it without checking for lost content. Orphan stylesheets, bare component files and deep folders stay visible as reports until a person decides. The five new file-tree guardrails check the convention at the file and list level; the fix boundary stays smaller than the rule set.

## What would end this

A fixer can prove intent for deletion or component creation from a test, a manifest or version history, or the standalone fixer is retired and repairs become review-only.

## Alternatives Considered

1. Delete an orphan stylesheet automatically (rejected: the missing component may be the real bug).
2. Create a matching component for an orphan stylesheet automatically (rejected: the stylesheet may be dead code).
3. Let `rule_tool_fix` run the file-tree repairs again (rejected: ADR 114 keeps deterministic guardrails separate from judgment repairs).
