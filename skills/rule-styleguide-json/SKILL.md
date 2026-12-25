---
name: rule-styleguide-json
description: >-
  Use when structuring JSON data or API responses. Covers validity and I-JSON rules, property naming, dates, numeric precision, schema patterns, JSONC and JSON Lines, canonical payloads and consistency.
tags:
  - "json"
  - "data"
  - "api"
  - "serialization"
  - "schema"
  - "i-json"
  - "jsonc"
  - "jsonl"
frameworks: [all]
guardrails:
  - json-date-iso8601
  - json-no-comments
  - json-no-trailing-comma
  - json-schema-present
  - json-valid
---

# JSON Style Guide and Standards

## Purpose

- JSON is a data interchange format, not a place for logic or comments.
- Keep JSON predictable, stable, and easy to diff in code reviews.

The format is defined by [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)
and [ECMA-404](https://ecma-international.org/publications-and-standards/standards/ecma-404/).
For data exchanged across systems, follow the narrower interoperability rules
of [I-JSON, RFC 7493](https://www.rfc-editor.org/rfc/rfc7493).

`package.json` belongs to [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md),
which owns the manifest rules (`pkg-no-corepack` and `pkg-no-engines`).

## Validity rules

- JSON must be valid JSON, no trailing commas.
- Use double quotes for all strings and property names.
- Allowed value types: object, array, string, number, boolean, null.
- Do not use `undefined`, functions, dates, or `NaN`/`Infinity`. Use `null` or omit the key.
- Comments are not valid JSON. Only a `.jsonc` file whose consumer accepts them may carry comments.
- Numbers are IEEE 754 doubles; do not assume exact decimal arithmetic.

See [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259) for the grammar and
[ECMA-404](https://ecma-international.org/publications-and-standards/standards/ecma-404/)
for the syntax.

## I-JSON interoperability rules

I-JSON ([RFC 7493](https://www.rfc-editor.org/rfc/rfc7493)) narrows JSON for
systems that must exchange it without surprises:

1. **No duplicate object keys.** Parsers accept them and the last one wins
   silently; a duplicate is a bug in the data, not a feature.
2. **Keep integers within the safe range.** Values beyond
   `Number.MAX_SAFE_INTEGER` (`9007199254740991`) lose precision in JavaScript
   and many other parsers. Send large integers as strings.
3. **Use a top-level object.** A contract or API payload is an object, not a
   bare scalar or an array, so it can carry metadata and grow compatibly.
4. **Use UTF-8 and one consistent newline convention** when writing JSON text.
5. **No NaN, Infinity or undefined.** They are not JSON values.

Large integer example:

```json
{
  "orderId": "842624379238401234",
  "sequence": 42
}
```

## Structure and consistency

- Keep a consistent shape for the same concept across the codebase.
- Prefer stable ordering of keys inside objects to reduce diff noise.
- Use arrays for ordered collections, objects for keyed lookups.
- Avoid deeply nested structures unless required by the domain.

## Naming conventions

- Use `camelCase` for keys by default.
- Use consistent suffixes: `Id`, `At`, `Url`, `isX`, `hasX`.
- Use plural names for arrays, singular for single objects.

## Numbers, precision, and units

- Do not store ambiguous numbers. Include units via naming or structure:
  - ✅ `timeoutMs`, `sizeRem`, `angleDeg`
  - ✅ `{ "value": 350, "unit": "ms" }` when multiple units are possible
- Store currency amounts as integer minor units plus an ISO 4217 currency code:
  - ✅ `{ "amountMinor": 1299, "currency": "EUR" }`
- Avoid mixing numeric strings and numbers for the same field.
- Keep integers within the safe range from I-JSON; very large identifiers are
  strings.

## Dates and time

- Store timestamps as ISO 8601 strings in UTC:
  - ✅ `"2026-01-19T10:15:00Z"`
- If timezone matters, include it explicitly.
- Do not store locale formatted dates; render them with `Intl`.
- ISO 8601 is the date-time standard; avoid ambiguous local formats.

## Booleans and nulls

- Use booleans for flags, not `"true"` or `"false"` strings.
- Use `null` only when "known empty" is meaningful.
- Prefer omitting optional fields over writing `null` everywhere.

## Schema mindset

- When a JSON file represents a contract, define a schema and follow it strictly.
- A contract declares its schema with `$schema` and carries a version field, so
  a broken or old payload is detected by machine rather than by convention.
- JSON Schema is the schema format; see the
  [JSON Schema specification](https://json-schema.org/specification).
- The schema file lives beside the data it describes and is validated in CI.
- Prefer explicit versioning for long-lived formats; bump the version on a
  breaking change and keep additive fields optional.

```json
{
  "$schema": "./user.schema.json",
  "schemaVersion": 1,
  "id": "usr_123",
  "createdAt": "2026-01-19T10:15:00Z",
  "items": []
}
```

A schema document itself declares its dialect at the top:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["id", "schemaVersion"]
}
```

## JSONC: comments for configuration files

JSONC is JSON with comments for configuration files whose consumer explicitly
accepts it, such as `tsconfig.json`, `biome.jsonc` and `turbo.jsonc`. Use the
`.jsonc` extension for it; a `.json` file never carries comments, even when a
tool happens to tolerate them. See
[VS Code JSON and JSONC](https://code.visualstudio.com/docs/languages/json).

```jsonc
{
  // Compiler options for this workspace
  "strict": true,
}
```

## JSON Lines

JSON Lines ([jsonlines.org](https://jsonlines.org/)) streams records as one
JSON value per line, with no outer array. It is the right shape for logs,
exports and large streams: each line is independently parseable, so a reader
can process a record without loading the file.

- One JSON value per line, UTF-8, newline (`\n`) terminated.
- No blank lines, no wrapping array, no trailing commas.
- Use the `.jsonl` extension; a parser reads line by line.
- The local article `06-databases/jsonl-the-format-we-didn-t-know-we-needed.md`
  is a secondary source on the format.

## Canonical payloads: JCS

When a canonical byte sequence matters, such as signing, hashing or comparing
payloads across systems, use the JSON Canonicalization Scheme
([RFC 8785](https://www.rfc-editor.org/rfc/rfc8785)): sorted object keys,
deterministic number serialization and no insignificant whitespace. Use a
tested JCS implementation instead of hand-sorting keys; JCS is not a schema
and does not replace validation.

```json
{ "amountMinor": 1299, "currency": "EUR", "id": "ord_123" }
```

## Formatting rules

- Use 2-space indentation.
- Newline at end of file.
- One property per line.
- Keep lines reasonably short for diffs.
- Prettier owns formatting with the repository
  [`.prettierrc`](../../.prettierrc) settings: `tabWidth: 2`, `printWidth: 180`,
  and a `*.jsonc` override with `trailingComma: "none"` so JSONC keeps the
  no-trailing-comma shape. Run `pnpm format` or
  `pnpm exec prettier --write <file.json>` instead of formatting by hand.

## Ordering guideline for object keys

When not constrained by an external spec, prefer this order:

1. identity and version: `id`, `type`, `schemaVersion`
2. metadata: `name`, `title`, `description`
3. core content fields
4. configuration and options
5. computed or derived fields
6. timestamps: `createdAt`, `updatedAt`
7. extensibility: `meta`, `extras`

## Examples

### Good

```json
{
  "id": "btn_primary",
  "name": "Primary Button",
  "isEnabled": true,
  "timeoutMs": 350,
  "createdAt": "2026-01-19T10:15:00Z",
  "tags": ["ui", "button"]
}
```

### Avoid

```json
{
  "timeout": "350",
  "enabled": "true",
  "price": 12.99
}
```

## Tooling and enforcement

- Always format JSON with Prettier on save.
- Validate JSON in CI to prevent broken files from landing in the repo.
- Validate contract files against their JSON Schema in CI.

---

## See also

- [rule-styleguide](../rule-styleguide/SKILL.md) - Style guides index
- [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md) - `package.json` and manifest rules
- [rule-mcp](../rule/SKILL.md) - Central skill index
