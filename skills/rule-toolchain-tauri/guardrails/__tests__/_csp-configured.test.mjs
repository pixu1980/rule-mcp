/** Red suite for tauri-csp-configured: tauri.conf.json sets a Content Security Policy. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-toolchain-tauri")?.guardrails ?? []).find((entry) => entry.id === "tauri-csp-configured");
assert.ok(rule, "rule not found: tauri-csp-configured");

const check = (code, fileName = "src-tauri/tauri.conf.json") => rule.check(code, { fileName });

test("tauri-csp-configured rejects a config without a CSP", () => {
  for (const code of ['{"app": {"security": {"capabilities": []}}}\n', '{"app": {"security": {"csp": null}}}\n', '{"app": {"security": {"csp": ""}}}\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /CSP/i);
  }
});

test("tauri-csp-configured accepts a CSP and skips non-config files", () => {
  assert.equal(check('{"app": {"security": {"csp": "default-src \'self\'"}}}\n').pass, true);
  assert.match(check('{"app": {}}\n', "src-tauri/src/lib.rs").note, /skip/i);
});
