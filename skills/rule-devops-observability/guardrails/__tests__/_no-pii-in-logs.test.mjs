/** Red suite for obs-no-pii-in-logs: log payloads do not carry literal PII fields. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-observability")?.guardrails ?? []).find((entry) => entry.id === "obs-no-pii-in-logs");
assert.ok(rule, "rule not found: obs-no-pii-in-logs");
const check = (code, fileName = "src/services/checkout.js") => rule.check(code, { fileName });
test("obs-no-pii-in-logs rejects literal email, password or token fields in logs", () => {
  for (const code of ['logger.info({ event: "login", email: user.email });\n', 'logger.info({ event: "login", password: input.password });\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /PII|email|password|token/i);
  }
});
test("obs-no-pii-in-logs accepts masked PII and skips non-code", () => {
  assert.equal(check('logger.info({ event: "login", email: maskEmail(user.email) });\n').pass, true);
  assert.match(check("logger.info({ email: user.email });\n", "README.md").note, /skip/i);
});
