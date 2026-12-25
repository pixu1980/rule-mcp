/** Guardrail `json-no-comments`: a .json file carries no comments. */

import { isJsonFile } from "./_json.js";
import { commentSpans, lineOf } from "./_json-scan.js";

export const jsonNoComments = {
  id: "json-no-comments",
  label: "No comments in a .json file",
  description: "RFC 8259 JSON has no comment syntax. A .json file that carries // or /* */ is invalid; use .jsonc only for configuration files whose consumer accepts JSONC.",
  check: (code, context) => {
    if (!isJsonFile(context?.fileName)) {
      return { pass: true, note: "Not a .json file, skipping" };
    }

    const spans = commentSpans(code);

    if (spans.length === 0) {
      return { pass: true };
    }

    return {
      pass: false,
      failCount: spans.length,
      detail: spans.map((span) => `${span.kind} comment on line ${lineOf(code, span.start)}`),
      suggestion: "Remove the comment from the .json file, or use a .jsonc file for configuration whose consumer accepts comments.",
    };
  },
};
