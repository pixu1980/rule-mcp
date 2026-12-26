/** Red suite for observability-redaction-at-emission: emission masks payloads at the source. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-observability")?.guardrails ?? []).find((entry) => entry.id === "observability-redaction-at-emission");
assert.ok(rule, "rule not found: observability-redaction-at-emission");
const check = (code, fileName = "src/services/checkout.js") => rule.check(code, { fileName });
test("observability-redaction-at-emission rejects an unmasked request or user payload", () => {
  for (const code of ['logger.info("checkout request", request);\n', 'tracer.record("user", user);\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /redact|mask|emission/i);
  }
});
test("observability-redaction-at-emission accepts masked payloads and skips non-code", () => {
  assert.equal(check('logger.info("checkout request", redact(request));\n').pass, true);
  assert.match(check("logger.info(request);\n", "README.md").note, /skip/i);
});
