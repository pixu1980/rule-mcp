/** Guardrail `hono-secure-headers` (backlog): Hono app registers secure headers middleware. */

// Boundary: this retained backlog id checks the Hono secureHeaders middleware
// wiring; the inherited `helmet-headers` area rule owns the header policy.

import { isJsFile } from "./_backend-hono-source.js";

const HONO_APP = /\bnew\s+Hono\b|import\s*\{[^}]*\bHono\b[^}]*\}\s*from\s*["']hono/iu;
const SECURE = /secureHeaders|hono\/secure-headers/iu;

export const honoSecureHeaders = {
  id: "hono-secure-headers",
  label: "Hono secureHeaders middleware is registered",
  description:
    "A Hono app without the secureHeaders middleware ships no response security headers on edge or Node runtimes. Register secureHeaders() early in the middleware chain.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a Hono application file, skipping" };
    }
    const text = String(code);
    if (!HONO_APP.test(text) || SECURE.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["Hono app has no secure headers middleware (hono/secure-headers); inherited helmet-headers owns the policy"],
      suggestion: 'Import { secureHeaders } from "hono/secure-headers" and app.use(secureHeaders()) early in the chain.',
    };
  },
};
