/** Red suite for electron-no-node-integration: nodeIntegration stays off in the renderer. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-toolchain-electron")?.guardrails ?? []).find((entry) => entry.id === "electron-no-node-integration");
assert.ok(rule, "rule not found: electron-no-node-integration");

const check = (code, fileName = "electron/main.js") => rule.check(code, { fileName });

test("electron-no-node-integration rejects nodeIntegration true", () => {
  const report = check("new BrowserWindow({ webPreferences: { nodeIntegration: true } });\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /nodeIntegration/i);
});

test("electron-no-node-integration passes false and skips non-source files", () => {
  assert.equal(check("new BrowserWindow({ webPreferences: { nodeIntegration: false } });\n").pass, true);
  assert.match(check("nodeIntegration: true\n", "README.md").note, /skip/i);
});
