/** Guardrail `auth-log-redaction` (backlog): auth logs redact credentials and tokens. */

import { isJsFile } from "./_backend-security-source.js";

const SECRET_LOG = /\.(?:info|debug|warn|error|log)\s*\([^\n]*(?:password|passwd|token|secret|authorization|cookie|apiKey)/iu;

export const authLogRedaction = {
  id: "auth-log-redaction",
  label: "Auth logs do not record secrets",
  description: "Logging passwords, tokens, cookies or authorization headers leaks credentials to every log sink. Record identifiers and outcomes only.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const match = SECRET_LOG.exec(String(code));
    if (!match) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["auth log line includes a credential or token field; redact secrets"],
      suggestion: "Log a user/request id and outcome instead of password, token, cookie or authorization fields.",
    };
  },
};
