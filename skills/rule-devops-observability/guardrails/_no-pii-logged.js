/** Guardrail `observability-no-pii-logged`: logs do not receive whole request/user objects. */
// Overlap split (ADR 328 amendment): this core rule owns the whole object; obs-no-pii-in-logs owns literal PII fields.

import { isJsFile } from "./_observability-source.js";

const LOG_CALL = /\b(?:console|logger|log)\.(?:log|info|warn|error|debug)\s*\(([^\n]*)\)/gu;
const WHOLE_OBJECT = /(?<![\w.])(?:request|user)(?![\w.]|\s*\.)/u;

export const observabilityNoPiiLogged = {
  id: "observability-no-pii-logged",
  label: "No whole request or user object in logs",
  description: "A console or structured log call that receives a whole request or user object dumps every PII field it carries. Log only the field or id needed.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const detail = [];
    for (const match of String(code).matchAll(LOG_CALL)) {
      const args = match[1] ?? "";
      if (WHOLE_OBJECT.test(args)) {
        detail.push(`whole request/user object passed to log call: ${match[0].trim().slice(0, 100)}`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Log specific fields such as userId or requestId, never the whole request/user object.",
    };
  },
};
