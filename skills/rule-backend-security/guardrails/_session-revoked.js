/** Guardrail `security-session-revoked`: logout revokes the session record, not only the cookie. */

import { isJsFile } from "./_backend-security-source.js";

const LOGOUT = /\b(?:logout|clearCookie)\b/iu;
const REVOKE = /\.(?:destroy|revoke|delete)\s*\(|revokeSession|deleteSession/iu;

export const securitySessionRevoked = {
  id: "security-session-revoked",
  label: "Logout revokes the session record",
  description: "Clearing the cookie changes the browser only; a copied token or another device stays valid. Logout must revoke or delete the server-side session.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const text = String(code);
    if (!LOGOUT.test(text) || !/clearCookie/u.test(text) || REVOKE.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["logout clears the cookie and leaves the session record valid"],
      suggestion: "Destroy/revoke the session record (sessionStore.destroy or session.destroy) before clearing the cookie.",
    };
  },
};
