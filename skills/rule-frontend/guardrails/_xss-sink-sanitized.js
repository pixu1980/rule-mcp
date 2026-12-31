/** Guardrail `xss-sink-sanitized`: an HTML sink is assigned only with sanitization. */

import { isJsFile } from "./_frontend-source.js";

const SINK = /\.(?:innerHTML|outerHTML)\s*=|\.dangerouslySetInnerHTML\s*=|\bv-html\s*=/u;
const SANITIZED = /sanitize|DOMPurify|trustedTypes|createContextualFragment/iu;

export const frontendXssSinkSanitized = {
  id: "xss-sink-sanitized",
  label: "HTML sinks are sanitized",
  description: "Assigning raw HTML into a sink such as innerHTML or dangerouslySetInnerHTML is an XSS path; sanitize first.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) return { pass: true, note: "Not a frontend code file, skipping" };
    const text = String(code);
    if (!SINK.test(text) || SANITIZED.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["HTML sink assigned without sanitization (xss-sink-sanitized)"],
      suggestion: "Sanitize with DOMPurify or avoid assigning raw HTML to the sink.",
    };
  },
};
