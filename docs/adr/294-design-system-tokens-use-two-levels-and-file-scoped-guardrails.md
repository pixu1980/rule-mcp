# 294: Design-system tokens use two levels and file-scoped guardrails

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: ui, design-system, tokens, guardrails, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

A generated interface drifts without a token contract: raw hex and spacing values multiply, component tokens skip the semantic layer, interactive controls miss states, motion ignores reduced-motion and local copies duplicate system components. DTCG 2025.10 defines a DTCG JSON shape that is still a draft preview, and rule-mcp styles allow no CSS classes or inline styles.

## Decision

Keep tokens in two categories, foundations (primitives plus semantic roles) and components; semantic roles describe purpose and only they change for a theme, and component tokens reference semantic roles. Use DTCG-conformant tokens.json with the 2025.10 preview schema as the source only when a second platform consumes tokens; otherwise the CSS partials are the source. Guard files under src/ with six rules: ui-token-no-hardcoded, ui-token-two-level, ui-states-required and ui-reduced-motion (Tier A), ui-no-remote-font and ui-reuse-system-component (Tier B), with a reasoned rule-mcp-allow comment as the escape hatch. a11y-focus-visible owns focus and rule-styleguide-css owns CSS syntax.

## Consequences

A raw value where a token exists fails the guardrail, and an exception carries a reason in the diff. The semantic layer is the only theme seam. Tier A rules promote after a 100 percent corpus gate; Tier B rules stay advisory where approval is a project decision.

## What would end this

DTCG publishes a stable format that changes the token shape. A project adopts a different token standard or a component library that owns its tokens.

## Alternatives Considered

1. One token layer with no semantic roles (rejected: theming mutates primitives and components). Enforce the look in review prose only (rejected: raw values return in generated code).
