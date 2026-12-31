/** Guardrail `json-no-trailing-comma`: no comma before a closing brace or bracket. */

import { isJsonLike } from "./_json.js";
import { lineOf, trailingCommaIndices } from "./_json-scan.js";

export const jsonNoTrailingComma = {
  id: "json-no-trailing-comma",
  label: "No trailing comma before } or ]",
  description: "A comma before the closing brace or bracket is not valid JSON and is easy to miss in review. Remove it in .json and .jsonc files; Prettier keeps it out.",
  check: (code, context) => {
    if (!isJsonLike(context?.fileName)) {
      return { pass: true, note: "Not a JSON file, skipping" };
    }

    const indices = trailingCommaIndices(code);

    if (indices.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: indices.length,
      detail: indices.map((index) => `trailing comma on line ${lineOf(code, index)}`),
      suggestion: "Remove the trailing comma before the closing } or ].",
    };
  },
};
