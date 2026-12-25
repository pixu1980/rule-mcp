/** Guardrail `json-valid`: a JSON or JSONC file parses in its own dialect. */

import { isJsonLike, parseJson } from "./_json.js";

export const jsonValid = {
  id: "json-valid",
  label: "JSON file parses",
  description: "A .json file must parse as strict RFC 8259 JSON; a .jsonc file parses with its comments and trailing commas allowed. Broken syntax in either dialect fails.",
  check: (code, context) => {
    if (!isJsonLike(context?.fileName)) {
      return { pass: true, note: "Not a JSON file, skipping" };
    }

    try {
      parseJson(code, context.fileName);

      return { pass: true };
    } catch (error) {
      return {
        pass: false,
        failCount: 1,
        detail: [`invalid JSON: ${error.message}`],
        suggestion: "Fix the JSON syntax; use valid RFC 8259 JSON, or JSONC only for a .jsonc configuration file.",
      };
    }
  },
};
