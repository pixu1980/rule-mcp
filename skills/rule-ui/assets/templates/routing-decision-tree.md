# UI routing decision tree

1. **Framework not stated?** Run `rule_tool_detect` before choosing a framework skill; do not guess.
2. **Visual direction, aesthetics or polish?** Route to [rule-ui-design-system](../../../rule-ui-design-system/SKILL.md), then [rule-styleguide](../../../rule-styleguide/SKILL.md) for the standards.
3. **Framework implementation?** Route to [rule-frontend](../../../rule-frontend/SKILL.md) or the framework leaf, with design-system and styleguide as companions.
4. **Accessibility review or keyboard/focus audit?** Route to [rule-styleguide-a11y](../../../rule-styleguide-a11y/SKILL.md).
5. **CSS architecture or selectors?** Route to [rule-styleguide-css](../../../rule-styleguide-css/SKILL.md), with naming as companion.
6. **File tree or naming?** Route to [rule-styleguide-naming](../../../rule-styleguide-naming/SKILL.md) and [rule-styleguide-file-tree](../../../rule-styleguide-file-tree/SKILL.md).
7. **Rendering, routing or data loading in a meta-framework?** Route to [rule-meta](../../../rule-meta/SKILL.md); its framework tables live there.
8. **Component templates or validation?** Read `rule://templates`, then run `rule_tool_check` before handoff.

## Prompt examples

| Request                                                      | Route                                                                   |
| ------------------------------------------------------------ | ----------------------------------------------------------------------- |
| "Make this onboarding screen feel calmer and more premium."  | [rule-ui-design-system](../../../rule-ui-design-system/SKILL.md)        |
| "Wire this form into our React component tree."              | [rule-frontend](../../../rule-frontend/SKILL.md), then a framework leaf |
| "Audit keyboard focus and contrast on this dialog."          | [rule-styleguide-a11y](../../../rule-styleguide-a11y/SKILL.md)          |
| "Move these styles into adoptedStyleSheets without classes." | [rule-styleguide-css](../../../rule-styleguide-css/SKILL.md)            |
| "Should this page render on the server or as an island?"     | [rule-meta](../../../rule-meta/SKILL.md)                                |
