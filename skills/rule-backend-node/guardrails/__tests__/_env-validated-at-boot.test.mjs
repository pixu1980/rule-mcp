/** Red suite for node-env-validated-at-boot: process.env is validated once at startup. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-node")?.guardrails ?? []).find((entry) => entry.id === "node-env-validated-at-boot");
assert.ok(rule, "rule not found: node-env-validated-at-boot");
const check = (code, fileName = "src/routes/report.ts") => rule.check(code, { fileName });
test("node-env-validated-at-boot rejects process.env reads at the use site", () => {
  const report = check('app.get("/report", (req, res) => {\n  res.json({ url: process.env.REPORT_URL });\n});\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /env|validated|boot|startup/i);
});
test("node-env-validated-at-boot accepts boot-validated config and skips docs", () => {
  assert.equal(check('app.get("/report", (req, res) => res.json({ url: config.reportUrl }));\n').pass, true);
  assert.match(check('app.get("/x", () => process.env.X);\n', "README.md").note, /skip/i);
});
