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
guardrails:
  - router-dead-link
  - router-tool-name
  - router-child-listed
  - router-quick-selection
  - router-no-stale-name
  - router-tag-single-owner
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

`rule_tool` scores skills with BM25 over section text, then adds skill-name and tag affinity, a graph bonus for related skills, and framework bias from the project. Two domain overrides apply: commit prompts route to `rule-styleguide-git`, and scope-reduction prompts route to `rule-process-ai`. Generic style prompts can land on this index; named topics land on the leaf.

## Shared Guardrails

Run `rule_tool_check skill=rule-styleguide code="..."` to validate code. Every rule family belongs to the leaf that owns it; the map below is generated from the guardrail loader.

<!-- census:begin:owner-map -->

| Owner                        | Rules                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rule-styleguide-a11y`       | `a11y-aria-hidden-focusable`, `a11y-aria-ref`, `a11y-aria-required`, `a11y-aria-valid`, `a11y-button-name`, `a11y-focus-visible`, `a11y-form-label`, `a11y-heading-order`, `a11y-html-lang`, `a11y-iframe-title`, `a11y-img-alt`, `a11y-landmark-unique`, `a11y-no-autoplay`, `a11y-positive-tabindex`, `a11y-redundant-role`, `a11y-role-button-focusable`, `a11y-test-required`, `a11y-video-captions` |
| `rule-styleguide-baseline`   | `baseline-no-date`, `baseline-state-annotation`, `baseline-vague`                                                                                                                                                                                                                                                                                                                                        |
| `rule-styleguide-comments`   | `comment-deprecated-successor`, `comment-license-header`, `comment-no-bare-marker`, `comment-suppression-reason`, `js-comment-no-history`, `jsdoc-required`, `no-commented-out-code`, `no-future-use-code`                                                                                                                                                                                               |
| `rule-styleguide-css`        | `css-comments-required`, `css-flex-first`, `css-layer-order`, `css-nesting-depth`, `css-no-ellipsis`, `css-no-important`, `css-unit-system`, `external-css`, `no-css-classes`, `no-inline-styles`                                                                                                                                                                                                        |
| `rule-styleguide-file-tree`  | `barrel-exports-match-files`, `barrel-file-tree`, `component-export-check`, `component-file-prefix`, `component-folder-barrel`, `file-tree-depth`, `file-tree-dist-untouched`, `file-tree-orphan-stylesheet`, `file-tree-single-html-entry`, `file-tree-test-placement`                                                                                                                                  |
| `rule-styleguide-git`        | `commit-body-wrap`, `commit-dco-trailer`, `commit-no-wip`, `commit-scope-required`, `commit-subject-length`, `commit-subject-pattern`                                                                                                                                                                                                                                                                    |
| `rule-styleguide-html`       | `data-part-naming`, `html-boilerplate`, `html-img-dimensions`, `html-landmarks`, `html-no-obsolete-elements`, `html-valid-nesting`, `semantic-html`                                                                                                                                                                                                                                                      |
| `rule-styleguide-i18n`       | `i18n-key-convention`, `i18n-no-hardcoded-strings`, `i18n-no-string-concat`, `i18n-rtl-logical-properties`, `i18n-use-intl-date`, `i18n-use-intl-number`                                                                                                                                                                                                                                                 |
| `rule-styleguide-javascript` | `js-array-flat-map`, `js-blank-line-before-return`, `js-blank-line-between-methods`, `js-blank-lines-blocks`, `js-const-top`, `js-for-loop-braces`, `js-if-braces`, `js-new-for-builtins`, `js-no-array-for-each`, `js-no-blank-lines-in-blocks`, `js-no-inline-blocks`, `js-node-protocol`, `js-prefer-replace-all`, `js-prefer-set-has`, `js-single-line-method`, `js-throw-new-error`                 |
| `rule-styleguide-json`       | `json-date-iso8601`, `json-no-comments`, `json-no-trailing-comma`, `json-schema-present`, `json-valid`                                                                                                                                                                                                                                                                                                   |
| `rule-styleguide-markdown`   | `md-fence-language`, `md-final-newline`, `md-heading-order`, `md-no-trailing-spaces`, `md-relative-links`, `md-single-h1`                                                                                                                                                                                                                                                                                |
| `rule-styleguide-naming`     | `file-naming`, `naming-boolean-prefix`, `naming-constants-upper-snake`, `naming-file-suffix`, `naming-no-type-prefix`                                                                                                                                                                                                                                                                                    |
| `rule-styleguide-typescript` | `ts-catch-unknown`, `ts-no-double-assertion`, `ts-no-explicit-any`, `ts-no-inline-type-gymnastics`, `ts-no-non-null-assertion`, `ts-no-record-string-unknown`, `ts-no-unchecked-suppression`, `ts-union-over-enum`                                                                                                                                                                                       |

<!-- census:end:owner-map -->

## Load order

| Start with                   | Load together                                            |
| ---------------------------- | -------------------------------------------------------- |
| `rule-styleguide-css`        | `rule-styleguide-a11y`, `rule-styleguide-baseline`       |
| `rule-styleguide-html`       | `rule-styleguide-a11y`, `rule-styleguide-i18n`           |
| `rule-styleguide-javascript` | `rule-styleguide-typescript`, `rule-styleguide-comments` |
| `rule-styleguide-naming`     | `rule-styleguide-file-tree`                              |

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index
