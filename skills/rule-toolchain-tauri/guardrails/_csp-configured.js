/** Guardrail `tauri-csp-configured`: tauri.conf.json sets a Content Security Policy. */

import { isTauriConfig } from "./_tauri-source.js";

const CSP = /"csp"\s*:\s*"([^"]*)"/u;

export const tauriCspConfigured = {
  id: "tauri-csp-configured",
  label: "tauri.conf.json sets a CSP",
  description: "A tauri.conf.json with no CSP leaves the webview without a content policy. Set app.security.csp to a non-empty policy.",
  check: (code, context) => {
    if (!isTauriConfig(context?.fileName)) {
      return { pass: true, note: "Not a JSON Tauri config, skipping" };
    }
    const text = String(code);
    const match = CSP.exec(text);
    const value = match?.[1]?.trim() ?? "";
    if (value !== "") {
      return { pass: true, note: "CSP is configured" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["tauri.conf.json has no CSP"],
      suggestion: "Set app.security.csp in tauri.conf.json, for example default-src 'self'.",
    };
  },
};
