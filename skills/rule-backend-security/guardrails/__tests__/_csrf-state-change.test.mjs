/** Red suite for csrf-state-change: the state-changing route has no CSRF defense. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "csrf-state-change");
assert.ok(rule, "rule not found: csrf-state-change");
const check = (code, fileName = "src/routes/transfer.ts") => rule.check(code, { fileName });
test("csrf-state-change rejects the violating sample", () => {
  const report = check('app.post("/transfer", transferHandler);\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /csrf|xsrf|state|change/i);
});
test("csrf-state-change accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('app.post("/transfer", csrfProtection, transferHandler);\n').pass, true);
  assert.match(check('app.post("/transfer", transferHandler);\n', "README.md").note, /skip/i);
});
