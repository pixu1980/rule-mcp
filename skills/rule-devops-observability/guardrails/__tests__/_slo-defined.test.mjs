/** Red suite for observability-slo-defined: every alert rule links a service objective. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-observability")?.guardrails ?? []).find((entry) => entry.id === "observability-slo-defined");
assert.ok(rule, "rule not found: observability-slo-defined");
const check = (code, fileName = "ops/alerts.yaml") => rule.check(code, { fileName, helpers: GUARDRAIL_HELPERS });
test("observability-slo-defined rejects an alert rule without a service objective", () => {
  const report = check("groups:\n  - name: checkout\n    rules:\n      - alert: HighErrorRate\n        expr: rate(errors[5m]) > 0.05\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /SLO|service objective/i);
});
test("observability-slo-defined accepts an SLO-backed alert and skips non-YAML", () => {
  assert.equal(
    check("groups:\n  - name: checkout\n    rules:\n      - alert: HighErrorRate\n        expr: rate(errors[5m]) > 0.05\n        labels:\n          slo: checkout_availability\n")
      .pass,
    true,
  );
  assert.match(check("alert: x\n", "README.md").note, /skip/i);
});
