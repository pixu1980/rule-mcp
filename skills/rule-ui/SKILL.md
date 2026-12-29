---
name: rule-ui
description: >-
  Use when a request asks to design, redesign, polish, review or validate a visible interface, and route to the right UI, design-system, frontend or styleguide skill. Covers design systems, component patterns, accessibility and styling tactics.
tags:
  - ui
  - frontend
  - design-system
  - accessibility
  - components
  - interaction-design
frameworks: [all]
---

# rule-ui - UI umbrella and routing layer

`rule-ui` is the UI topic umbrella. It sits above visual design,
frontend frameworks, component templates, and styleguide validation so agents
can treat UI as a first-class topic, just like backend, data, DevOps, process,
platform, styleguide, and toolchain.

Use this skill when the user asks to create, redesign, polish, review, or
validate any visible interface.

## Routing contract

| User intent                             | Primary skill                                                   | Required companions                                                                                        |
| --------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Visual direction, aesthetics, UI polish | [rule-ui-design-system](../rule-ui-design-system/SKILL.md)      | [rule-styleguide](../rule-styleguide/SKILL.md)                                                             |
| Framework component implementation      | [rule-frontend](../rule-frontend/SKILL.md) or a framework skill | [rule-ui-design-system](../rule-ui-design-system/SKILL.md), [rule-styleguide](../rule-styleguide/SKILL.md) |
| Component template generation           | the `rule://templates` resource                                 | `rule_tool_check`                                                                                          |
| Accessibility review                    | [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md)        | `rule_tool_check`                                                                                          |
| CSS architecture                        | [rule-styleguide-css](../rule-styleguide-css/SKILL.md)          | [rule-styleguide-naming](../rule-styleguide-naming/SKILL.md)                                               |
| File tree and naming                    | [rule-styleguide-naming](../rule-styleguide-naming/SKILL.md)    | `rule_tool_check` with `rule-styleguide-file-tree`                                                         |

## Required workflow

1. Start with `rule-mcp` when task scope is ambiguous.
2. Use `rule-ui` to frame UI responsibilities.
3. Use `rule-ui-design-system` to define the aesthetic direction.
4. Use the framework skill (`rule-frontend-react`, `rule-frontend-vue`,
   `rule-frontend-svelte`, etc.) for implementation details.
5. Read the template you need from the `rule://templates` resource.
6. Validate with `rule_tool_check` before final handoff.

## UI constraints and their owners

The owning skill defines each constraint; this router only points at it.

| Constraint                                     | Owner                                                                                                                               |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Zero CSS classes                               | [rule-styleguide-css](../rule-styleguide-css/SKILL.md)                                                                              |
| Zero inline styles                             | [rule-styleguide-css](../rule-styleguide-css/SKILL.md)                                                                              |
| Semantic HTML before generic containers        | [rule-styleguide-html](../rule-styleguide-html/SKILL.md)                                                                            |
| External CSS or adoptedStyleSheets only        | [rule-styleguide-css](../rule-styleguide-css/SKILL.md)                                                                              |
| `data-part` and state attributes for selectors | [rule-styleguide-html](../rule-styleguide-html/SKILL.md)                                                                            |
| WCAG 2.2 AA accessibility baseline             | [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md)                                                                            |
| Visible focus and keyboard support             | [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md)                                                                            |
| Reduced-motion behavior for animated UI        | [rule-ui-design-system](../rule-ui-design-system/SKILL.md)                                                                          |
| Barrel file tree and naming conventions        | [rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md) and [rule-styleguide-naming](../rule-styleguide-naming/SKILL.md) |

## Decision tree and prompt examples

Use the [routing decision tree](assets/templates/routing-decision-tree.md) for the ordered path, the `rule_tool_detect` step when the framework is unknown, and the prompt-example table.

## UI architecture checklist

- [ ] Purpose and primary user are stated.
- [ ] Visual direction is selected through `rule-ui-design-system`.
- [ ] Framework implementation skill is selected.
- [ ] Semantic HTML and accessibility requirements are mapped.
- [ ] CSS selectors avoid classes and inline styles.
- [ ] Component/file tree follows `rule-styleguide-naming`.
- [ ] the `rule://templates` resource is used where a template exists.
- [ ] `rule_tool_check` passes or reports known exceptions.

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill and tool dispatcher
- [rule-ui-design-system](../rule-ui-design-system/SKILL.md) - Visual design direction
- [rule-frontend](../rule-frontend/SKILL.md) - Frontend framework routing
- [rule-styleguide](../rule-styleguide/SKILL.md) - Shared implementation standards
- [rule-meta](../rule-meta/SKILL.md) - Meta-framework dispatcher: rendering, routing and data loading; its tables stay there
