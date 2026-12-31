/** Guardrail `obs-no-pii-in-logs`: log payloads carry no literal PII fields. */
// Overlap split (ADR 328 amendment): this backlog rule owns literal PII fields; observability-no-pii-logged owns whole objects.

import { isJsFile } from "./_observability-source.js";

const LOG_CALL = /\b(?:logger|log)\.(?:log|info|warn|error|debug)\s*\(([^\n]*)\)/gu;
const PII_FIELD = /\b(email|password|passwd|authorization|token|secret|cardNumber|creditCard|phone|ssn)\s*:\s*([^,}\n]+)/giu;
const MASKED = /\b(?:mask|redact|sanitize|hash|last4)\w*\s*\(/iu;

export const obsNoPiiInLogs = {
  id: "obs-no-pii-in-logs",
  label: "No literal PII fields in log payloads",
  description: "Email, password, token and card fields in a log payload are PII. Mask them at the source or omit them; only the field needed for diagnosis belongs in the event.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const detail = [];
    for (const call of String(code).matchAll(LOG_CALL)) {
      for (const match of (call[1] ?? "").matchAll(PII_FIELD)) {
        const value = match[2] ?? "";
        if (!MASKED.test(value)) {
          detail.push(`literal PII field in log payload: ${match[1]}`);
        }
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Remove the PII field or wrap the value with maskEmail/mask/redact before logging.",
    };
  },
};
