/** Guardrail `json-date-iso8601`: *At fields are ISO 8601 UTC timestamp strings. */

import { isJsonLike, normalize, parseJson } from "./_json.js";

const DATE_KEY = /At$/u;
const SCHEMA_FILE = /\.schema\.jsonc?$/iu;
const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/u;

function walk(value, path, detail) {
  if (Array.isArray(value)) {
    value.forEach((entry, index) => walk(entry, `${path}.${index}`, detail));

    return;
  }

  if (!value || typeof value !== "object") {
    return;
  }

  for (const [key, entry] of Object.entries(value)) {
    const field = path ? `${path}.${key}` : key;

    if (DATE_KEY.test(key) && entry !== null) {
      const valid = typeof entry === "string" && ISO_UTC.test(entry) && !Number.isNaN(Date.parse(entry));

      if (!valid) {
        detail.push(`${field} is not an ISO 8601 UTC timestamp: ${JSON.stringify(entry)}`);
      }
    }

    walk(entry, field, detail);
  }
}

export const jsonDateIso8601 = {
  id: "json-date-iso8601",
  label: "*At fields are ISO 8601 UTC timestamps",
  description: "A field ending in At stores a UTC instant as an ISO 8601 string ending in Z, such as 2026-01-19T10:15:00Z. Localized dates and bare numbers are not timestamps.",
  check: (code, context) => {
    if (!isJsonLike(context?.fileName)) {
      return { pass: true, note: "Not a JSON file, skipping" };
    }

    if (SCHEMA_FILE.test(normalize(context.fileName))) {
      return { pass: true, note: "JSON Schema document, skipping data date fields" };
    }

    let parsed;

    try {
      parsed = parseJson(code, context.fileName);
    } catch {
      return { pass: true, note: "Invalid JSON; json-valid reports it" };
    }

    const detail = [];
    walk(parsed, "", detail);

    if (detail.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: detail.length,
      detail,
      suggestion: "Use an ISO 8601 UTC timestamp string such as 2026-01-19T10:15:00Z (with a trailing Z).",
    };
  },
};
