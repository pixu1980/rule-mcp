# 305: Prettier formats Markdown, markdownlint checks rules and guardrails trigger on .md only

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: styleguide, markdown, guardrails, trigger, prettier, markdownlint, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The repository runs Prettier over `**/*.{js,mjs,json,md}` and owns a Markdown skill with its own six syntax rules. Prettier formats spacing, tables and wrapping; it does not check heading increments, fence languages, duplicate headings, empty links or final newlines. markdownlint covers those rules, and its rule catalog is the citation source. The Markdown guardrails judge `.md` syntax, not `.mdx`, `.markdown` or other text formats, and they must ignore examples inside fenced code and frontmatter.

## Decision

Prettier is the Markdown formatter and keeps the repository `.prettierrc` settings. markdownlint is the rule linter for the rules Prettier does not cover; `.markdownlint.json` commits the selected rule set (`MD001`, `MD009` with two-space hard breaks, `MD024`, `MD040`, `MD042`, `MD047`). The dependency and CI wiring are recorded for the tooling phase; the committed configuration states the intended rules now.

The six `md-*` guardrails trigger only on `.md` files; every other extension, including `.mdx`, skips with a note. The shared Markdown scanner blanks fenced code and YAML frontmatter before heading, space and link rules; `md-relative-links` ignores inline code and rejects GitHub/GitLab blob, tree, raw and raw.githubusercontent URLs; `md-no-trailing-spaces` allows exactly two spaces at the end of a non-empty line for an intentional hard break; `md-fence-language` requires a non-empty info string. The `rule-styleguide-markdown` skill owns syntax and structure; `rule-process-ai` owns punctuation/English prose, `rule-process-readme` the README shape and `rule-process-adr` the ADR template.

## Consequences

Formatters and rule linters do not fight: Prettier writes bytes and markdownlint reports semantic rule failures. The six guardrails cover the repository subset on `.md` only, while `.mdx` and prose formats stay outside this trigger. A new dialect needs a helper update and this record; a new rule id needs both `guardrails/index.js` and SKILL frontmatter registration. The markdownlint dependency is not installed yet, so the configuration is a contract for the wiring step rather than an active gate.

## What would end this

Prettier grows the semantic rules markdownlint covers, markdownlint is replaced by a single tool that formats and checks, or `.mdx` becomes a supported trigger with its own parser.

## Alternatives Considered

1. One formatter that also checks every rule (rejected: Prettier owns output bytes, not semantic checks).
2. Run Markdown guardrails on all text and code files (rejected: examples in other formats would be flagged as documents).
3. Enable every markdownlint rule with `default: true` (rejected: opinionated rules would fight this repository's existing docs).
