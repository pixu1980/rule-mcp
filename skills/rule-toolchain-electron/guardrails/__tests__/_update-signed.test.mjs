/** Red suite for electron-update-signed: an update path verifies a signature. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-toolchain-electron")?.guardrails ?? []).find((entry) => entry.id === "electron-update-signed");
assert.ok(rule, "rule not found: electron-update-signed");

const check = (code, fileName = "electron/main.js") => rule.check(code, { fileName });

test("electron-update-signed rejects an update path with no signature verification", () => {
  const code = 'autoUpdater.setFeedURL({ url: "https://updates.example.com" });\nautoUpdater.checkForUpdates();\n';
  const report = check(code);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /signature/i);
});

test("electron-update-signed accepts a verified update path and skips non-update code", () => {
  const good = "autoUpdater.verifyUpdateCodeSignature = true;\nautoUpdater.checkForUpdates();\n";
  assert.equal(check(good).pass, true);
  assert.equal(check('console.log("hello");\n').pass, true);
  assert.match(check("autoUpdater.checkForUpdates();\n", "README.md").note, /skip/i);
});
