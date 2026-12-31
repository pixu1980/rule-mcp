/** Red suite for observability-no-pii-logged: log calls do not receive whole request/user objects. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-observability")?.guardrails ?? []).find((entry) => entry.id === "observability-no-pii-logged");
assert.ok(rule, "rule not found: observability-no-pii-logged");
const check = (code, fileName = "src/services/checkout.js") => rule.check(code, { fileName });
test("observability-no-pii-logged rejects whole request or user objects in log calls", () => {
  for (const code of ["console.log(user);\n", 'logger.info({ event: "login", user });\n', "console.error(request);\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /user|request|object|PII/i);
  }
});
test("observability-no-pii-logged accepts field reads and skips non-code", () => {
  assert.equal(check('logger.info({ event: "login", userId: user.id });\n').pass, true);
  assert.match(check("console.log(user);\n", "README.md").note, /skip/i);
});
