/** Guardrail `obs-structured-logs`: logs emit structured event objects, not console strings. */

import { isJsFile } from "./_observability-source.js";

const UNSTRUCTURED = /\bconsole\.(?:log|info|warn|error|debug)\s*\(\s*(?!\{)/gu;

export const obsStructuredLogs = {
  id: "obs-structured-logs",
  label: "Logs use structured fields",
  description:
    "A console call with a bare string, template or concatenation is not queryable. Emit a structured event object with timestamp, severity, trace id, operation and outcome.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const matches = [...String(code).matchAll(UNSTRUCTURED)];
    return {
      pass: matches.length === 0,
      failCount: matches.length,
      detail: matches.map((match) => `unstructured console log call: ${match[0].trim()}`),
      suggestion: "Replace console.log strings with a structured logger call such as logger.info({ event, ...fields }).",
    };
  },
};
