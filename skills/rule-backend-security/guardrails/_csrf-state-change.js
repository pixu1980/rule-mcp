/** Guardrail `csrf-state-change` (backlog): state-changing routes carry CSRF defense. */

import { isJsFile } from "./_backend-security-source.js";

const STATE_CHANGE = /\.(?:post|put|patch|delete)\s*\(/u;
const CSRF = /csrf|xsrf|csrfToken|doubleSubmit|csrfProtection/iu;

export const csrfStateChange = {
  id: "csrf-state-change",
  label: "State-changing routes have CSRF defense",
  description: "Cookie-authenticated POST/PUT/PATCH/DELETE routes need a CSRF token or same-site protection; otherwise a third-party page can trigger them.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const text = String(code);
    if (!STATE_CHANGE.test(text) || CSRF.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["state-changing route has no CSRF defense"],
      suggestion: "Apply CSRF middleware (token/double-submit) or same-site cookie protection on state-changing routes.",
    };
  },
};
