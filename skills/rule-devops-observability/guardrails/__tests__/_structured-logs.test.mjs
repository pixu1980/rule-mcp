/** Red suite for obs-structured-logs: log calls emit structured fields, not console strings. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-observability")?.guardrails ?? []).find((entry) => entry.id === "obs-structured-logs");
assert.ok(rule, "rule not found: obs-structured-logs");
const check = (code, fileName = "src/services/checkout.js") => rule.check(code, { fileName });
test("obs-structured-logs rejects unstructured console string logs", () => {
  for (const code of ['console.log("checkout failed " + error.message);\n', "console.log(`user ${id} logged in`);\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /structured/i);
  }
});
test("obs-structured-logs accepts structured logger events and skips non-code", () => {
  assert.equal(check('logger.error({ event: "checkout_failed", error: error.message });\n').pass, true);
  assert.match(check('console.log("x");\n', "README.md").note, /skip/i);
});
