/** Guardrail `ssrf-allowlist` (backlog): user-controlled outbound URLs check an allowlist. */

import { isJsFile } from "./_backend-security-source.js";

const USER_URL = /\b(?:fetch|axios\.get|http\.get|https\.get)\s*\([^)]*(?:req\.query\.url|req\.body\.url|request\.query\.url|userUrl|inputUrl)/u;
const ALLOWLIST = /ALLOWED_HOSTS|allowedHosts|allowlist|new URL\([^)]*\)\.hostname|\.hostname\s*===/iu;

export const ssrfAllowlist = {
  id: "ssrf-allowlist",
  label: "Outbound requests check a host allowlist",
  description: "Fetching a user-supplied URL lets clients reach internal metadata services and private networks. Parse the URL and allowlist its host.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a security source file, skipping" };
    }
    const text = String(code);
    if (!USER_URL.test(text) || ALLOWLIST.test(text)) return { pass: true, failCount: 0, detail: [] };
    return {
      pass: false,
      failCount: 1,
      detail: ["outbound request uses a user-controlled URL with no host allowlist (SSRF)"],
      suggestion: "Parse with new URL(), check .hostname against an allowlist, and reject private IP ranges.",
    };
  },
};
