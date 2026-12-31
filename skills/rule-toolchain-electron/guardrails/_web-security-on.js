/** Guardrail `electron-web-security-on`: webSecurity stays on and the CSP is strict. */

import { isWebFile } from "./_electron-source.js";

const WEB_SECURITY_OFF = /\bwebSecurity\s*:\s*false\b/u;
const CSP_CONTEXT = /Content-Security-Policy|content-security-policy|script-src|default-src/u;
const RELAXED_CSP = /\b(?:unsafe-inline|unsafe-eval)\b|default-src\s+\*/u;

export const electronWebSecurityOn = {
  id: "electron-web-security-on",
  label: "Keep webSecurity on and the CSP strict",
  description: "webSecurity false disables the same-origin policy, and a relaxed CSP (unsafe-inline, unsafe-eval, wildcard default) reopens the injection surface.",
  check: (code, context) => {
    if (!isWebFile(context?.fileName)) {
      return { pass: true, note: "Not a web source file, skipping" };
    }
    const text = String(code);
    const detail = [];
    if (WEB_SECURITY_OFF.test(text)) {
      detail.push("webSecurity: false disables the renderer same-origin policy");
    }
    if (CSP_CONTEXT.test(text)) {
      for (const match of text.matchAll(new RegExp(RELAXED_CSP.source, "gu"))) {
        detail.push(`relaxed CSP directive: ${match[0]}`);
      }
    }
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Keep webSecurity true, set contextIsolation true, and keep the Content Security Policy shell free of unsafe-inline, unsafe-eval and wildcard defaults.",
    };
  },
};
