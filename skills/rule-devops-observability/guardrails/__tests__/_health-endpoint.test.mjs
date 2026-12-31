/** Red suite for obs-health-endpoint: HTTP services expose health and readiness endpoints. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-observability")?.guardrails ?? []).find((entry) => entry.id === "obs-health-endpoint");
assert.ok(rule, "rule not found: obs-health-endpoint");
const check = (code, fileName = "src/services/checkout.js") => rule.check(code, { fileName });
test("obs-health-endpoint rejects a routed service with no health endpoint", () => {
  const report = check('app.get("/checkout", handler);\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /health|ready/i);
});
test("obs-health-endpoint accepts health and readiness routes and skips non-routed code", () => {
  assert.equal(check('app.get("/health", handler);\napp.get("/ready", handler);\napp.get("/checkout", handler);\n').pass, true);
  assert.match(check("export const x = 1;\n", "src/services/checkout.js").note, /No HTTP routes|skip/i);
});
