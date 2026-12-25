# 303: The i18n guardrails trigger on UI files and skip Markdown

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: styleguide, i18n, guardrails, trigger, markdown, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The six i18n guardrails judge UI source: concatenated sentences, manual date and number formatting, physical CSS direction properties, hardcoded markup text and non-semantic keys. The guardrail engine also checks Markdown prose through the baseline, comments, markdown and README skills. A plan or doc that quotes `margin-left` or `"Delete " + name` is an example, not UI code, and flagging it would make the i18n skill noisy outside its area. The engine receives code and a file name, not a language server or an AST.

## Decision

The i18n guardrails trigger only when `context.fileName` carries one of the UI extensions `.js`, `.jsx`, `.ts`, `.tsx`, `.vue`, `.svelte`, `.html` or `.css`. They skip every other file, and `.md`/`.mdx` are always excluded, even though their names are text. The trigger lives in `skills/rule-styleguide-i18n/guardrails/_ui.js`; every rule starts with the same skip note. Markdown stays owned by `rule-styleguide-markdown`, baseline and prose skills; JSON locale files are not in this trigger and remain data files. Code comments are stripped before matching so a documented counterexample in a `.js` comment does not fire.

## Consequences

Plans, READMEs and audits can quote broken i18n code without a finding. Every UI file with one of the eight extensions gets all six rules; a `.js` config file is still a UI file by extension, so the trigger stays simple and predictable. Adding a new UI extension or a non-UI language means editing one helper and this record, not six rules. Locale files (`.json`) need their own validation or the pseudo-locale script.

## What would end this

A language-aware rule engine passes the markup or script kind instead of the file extension, the i18n skill is split by framework, or locale data validation takes over the JSON side.

## Alternatives Considered

1. Run the rules on every text file (rejected: documentation and fixtures would report examples as defects).
2. Trigger only on template extensions such as `.jsx`, `.vue` and `.html` (rejected: `.js`/`.ts` formatting and translation calls would be missed).
3. Trigger on `.json` locale files too (rejected: these rules inspect UI call sites and styles, not translated message data).
