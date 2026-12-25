# 304: The JSON rules split .json and .jsonc with comments scoped to .json

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: styleguide, json, jsonc, guardrails, trigger, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The JSON skill covers strict JSON interchange and the configuration files this repository writes as JSONC (`tsconfig.json`, `biome.jsonc`, `turbo.jsonc`). RFC 8259 has no comments and no trailing commas; VS Code JSONC accepts comments and trailing commas. A single parser or trigger would either reject valid configuration files or let comments into interchange data. The guardrail engine receives code and a file name, not a parser configuration.

## Decision

The five JSON guardrails trigger only on `.json` and `.jsonc`; every other extension skips with a note. `.json` parses with strict `JSON.parse` and rejects comments and trailing commas. `.jsonc` uses a JSONC-aware parse (comments and trailing commas removed before `JSON.parse`), while the comment rule fires on `.json` only and the trailing-comma rule fires on both dialects as repository policy. The schema and `*At` timestamp rules parse with the dialect-aware parser and skip invalid syntax so `json-valid` owns that finding. JSON Lines (`.jsonl`) stays outside this trigger and has its own format guidance.

**Amendment 2026-12-25 (Prettier):** `.prettierrc` carries a `*.jsonc` override with `trailingComma: "none"`, so Prettier does not reintroduce the trailing comma the JSON guardrail rejects. The Turbo template `turbo.jsonc` follows the same shape.

## Consequences

A configuration file with comments is accepted only under `.jsonc`; a `.json` file with comments fails both `json-no-comments` and `json-valid`. The validity rule never contradicts the comment rule because each dialect has one parser path. New JSON dialects need an explicit extension and a parser choice in this record, not a widened trigger. Files in other languages and Markdown stay unaffected.

## What would end this

A shared JSON/JSONC parser package replaces the scanner, JSONC gains a standard file extension or separator, or `.json` is allowed comments by a new owner decision.

## Alternatives Considered

1. Parse every JSON file with the JSONC parser (rejected: comments would pass `.json` validity and hide a real defect).
2. Reject comments in `.jsonc` too (rejected: configuration tools document JSONC with comments).
3. Trigger on every `.json`, `.jsonc` and `.jsonl` file with one parser (rejected: JSON Lines is a line-delimited stream, not a JSON document).
