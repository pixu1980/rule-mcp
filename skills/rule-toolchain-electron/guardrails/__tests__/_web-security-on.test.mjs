/** Red suite for electron-web-security-on: webSecurity stays on and the CSP is strict. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-toolchain-electron")?.guardrails ?? []).find((entry) => entry.id === "electron-web-security-on");
assert.ok(rule, "rule not found: electron-web-security-on");

const check = (code, fileName = "electron/main.js") => rule.check(code, { fileName });

test("electron-web-security-on rejects webSecurity false and relaxed CSP directives", () => {
  for (const code of [
    "new BrowserWindow({ webPreferences: { webSecurity: false } });\n",
    "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self' 'unsafe-inline'\">\n",
    '<meta http-equiv="Content-Security-Policy" content="script-src \'unsafe-eval\'">\n',
  ]) {
    const report = check(code, code.startsWith("<") ? "electron/index.html" : "electron/main.js");
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /security|CSP|unsafe/i);
  }
});

test("electron-web-security-on accepts strict settings and skips non-web files", () => {
  assert.equal(check("new BrowserWindow({ webPreferences: { webSecurity: true } });\n").pass, true);
  assert.equal(check('<meta http-equiv="Content-Security-Policy" content="default-src \'self\'">\n', "electron/index.html").pass, true);
  assert.match(check("webSecurity: false\n", "docs/notes.md").note, /skip/i);
});
