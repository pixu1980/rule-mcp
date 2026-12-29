---
name: rule-styleguide
description: >-
  Style guides index - entry point for all coding style, conventions, best practices, guidelines, naming, and formatting rules.
  Use when the prompt mentions styleguides, coding standards, best practices, guidelines, conventions, or code formatting.
  Routes to the correct sub-skill based on topic: HTML semantics, CSS architecture, JS/TS conventions, JSON structure,
  Markdown formatting, naming, file-tree layout, comments and JSDoc, accessibility (WCAG/a11y), or internationalization (i18n/l10n).
tags:
  - "styleguide"
  - "index"
  - "html"
  - "css"
  - "javascript"
  - "a11y"
  - "i18n"
  - "naming"
  - "comments"
  - "file-tree"
  - "conventions"
  - "best-practices"
  - "guidelines"
  - "standards"
  - "formatting"
  - "code-style"
  - "code-quality"
frameworks: [all]
---

# rule-styleguide - Style Guides Index

This is the **umbrella index** for all coding style guides.
Use this as entry point for any prompt about coding style, conventions, best practices, or guidelines.

The `rule-mcp` routing tool uses this skill's description and tags to detect style-related queries.
Once routed here, consult the table below and load the specific sub-skill's SKILL.md for detailed rules.

---

## Available Guides

| Skill                                                                      | Covers                                                                                                       | When to use                                        |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| [rule-styleguide-html](../rule-styleguide-html/SKILL.md)                   | The mandatory document boilerplate, semantic HTML, document structure, template engine syntax, valid nesting | Any page, and every HTML template or component     |
| [rule-styleguide-css](../rule-styleguide-css/SKILL.md)                     | Data-part selectors, element selectors, cascade layers, custom properties, CSS comments                      | Styling any component                              |
| [rule-styleguide-configuration](../rule-styleguide-configuration/SKILL.md) | Base project config files: .gitignore, .editorconfig, .nvmrc, .env.example, README, LICENSE, CONTRIBUTING    | Setting up or auditing a repository                |
| [rule-styleguide-git](../rule-styleguide-git/SKILL.md)                     | Atomic Conventional Commits with a mandatory scope, branch naming, commit-msg and pre-push discipline        | Writing, validating or preparing git commits       |
| [rule-styleguide-javascript](../rule-styleguide-javascript/SKILL.md)       | Naming, functions, classes, async, JSDoc, Playwright + axe-core testing                                      | Writing JS/TS modules                              |
| [rule-styleguide-json](../rule-styleguide-json/SKILL.md)                   | Structure, property naming, date formats, numeric precision                                                  | API contracts or config files                      |
| [rule-styleguide-baseline](../rule-styleguide-baseline/SKILL.md)           | The three support states, what a fallback costs, `@supports`, the project's support floor                    | Deciding whether a platform feature is safe to use |
| [rule-styleguide-markdown](../rule-styleguide-markdown/SKILL.md)           | Headings, lists, code blocks, tables, links, tone                                                            | Writing documentation                              |
| [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md)                   | WCAG 2.2 AA, ARIA, AI Behavioral Contract, Compliance Profiles, platform-native mapping                      | Every PR - accessibility is mandatory              |
| [rule-styleguide-i18n](../rule-styleguide-i18n/SKILL.md)                   | Translation keys, plurals, `Intl` dates/numbers/currencies, RTL layout, pseudo-localization                  | Shipping in more than one language or region       |
| [rule-styleguide-naming](../rule-styleguide-naming/SKILL.md)               | PascalCase, camelCase, UPPER_SNAKE_CASE, barrel pattern, `_` prefix, directory layout                        | Creating new files, folders, or exports            |
| [rule-styleguide-typescript](../rule-styleguide-typescript/SKILL.md)       | any vs unknown, type guards, unions over enum, generics, never, readonly                                     | Writing or reviewing TypeScript                    |
| [rule-styleguide-comments](../rule-styleguide-comments/SKILL.md)           | What a comment is for, and the three kinds never committed: commented-out code, future-use code, history     | Writing or reviewing a comment                     |
| [rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md)         | The underscore-barrel convention, where a component folder puts its `index.js`, what a barrel re-exports     | Laying out a source tree                           |

---

## How routing works

1. The `rule-mcp` tool receives your prompt and scores all skills by keyword matching
2. Generic queries ("style rules", "best practices", "guidelines", "conventions") match **this index** first
3. Topic-specific queries ("CSS selectors", "HTML semantics", "JS naming") match the **sub-skill** directly
4. Either way, the relevant sub-skill's SKILL.md is where the detailed rules live

**Example:** User says "CSS best practices" -> router scores `rule-styleguide-css` highest -> load its SKILL.md directly.
User says "what are the coding standards" -> router scores `rule-styleguide` (this index) -> then browse the table above.

---

## Shared Guardrails

Run `rule_tool_check skill=rule-styleguide code="..."` to validate code.

Key guardrails enforced across all styleguides:

- **no-css-classes**: Zero `.class` selectors - use element + `[data-part]` only
- **no-inline-styles**: Zero `style="..."` attributes
- **semantic-html**: Zero `<div>` where semantic element exists
- **external-css**: CSS via `adoptedStyleSheets` or framework-native import
- **barrel-file-tree**: Every folder has `index.js` barrel
- **file-naming**: `_PascalCase.ext` for components
- **data-part-naming**: Child elements use `data-part="role"`
- **jsdoc-required**: JSDoc on every exported symbol
- **css-comments-required**: Comments on every CSS file
- **a11y-test-required**: Playwright + axe-core a11y tests

---

## See also

- [rule-styleguide-configuration](../rule-styleguide-configuration/SKILL.md) - Project config files (.gitignore, .editorconfig, etc.)
- [rule-ui-design-system](../rule-ui-design-system/SKILL.md) - Design system component patterns
- [rule-mcp](../rule/SKILL.md) - Central skill index
