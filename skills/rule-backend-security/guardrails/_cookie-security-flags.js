/** Guardrail `cookie-security-flags` (backlog): auth cookies set HttpOnly, Secure and SameSite. */

import { isJsFile } from "./_backend-security-source.js";

const COOKIE = /\.cookie\s*\(/u;
const HTTP_ONLY = /httpOnly\s*:\s*true/iu;
const SECURE = /secure\s*:\s*true/iu;
const SAME_SITE = /sameSite\s*:/iu;

export const cookieSecurityFlags = {
  id: "cookie-security-flags",
  label: "Auth cookies set security flags",
  description: "A session cookie without HttpOnly, Secure and SameSite leaks to scripts, plaintext transport or cross-site requests.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const text = String(code);
    if (!COOKIE.test(text)) return { pass: true, failCount: 0, detail: [] };
    const missing = [];
    if (!HTTP_ONLY.test(text)) missing.push("HttpOnly");
    if (!SECURE.test(text)) missing.push("Secure");
    if (!SAME_SITE.test(text)) missing.push("SameSite");
    if (missing.length === 0) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: [`auth cookie missing flags: ${missing.join(", ")}`],
      suggestion: 'Set { httpOnly: true, secure: true, sameSite: "strict" } on every auth cookie.',
    };
  },
};
