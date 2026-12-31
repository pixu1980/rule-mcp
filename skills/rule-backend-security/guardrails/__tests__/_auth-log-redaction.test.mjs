/** Red suite for auth-log-redaction: the auth log includes password and token. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "auth-log-redaction");
assert.ok(rule, "rule not found: auth-log-redaction");
const check = (code, fileName = "src/auth/login.ts") => rule.check(code, { fileName });
test("auth-log-redaction rejects the violating sample", () => {
  const report = check('logger.info("login", { email, password, token });\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /log|redact|password|token|secret/i);
});
test("auth-log-redaction accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('logger.info("login", { userId: user.id });\n').pass, true);
  assert.match(check('logger.info("login", { email, password, token });\n', "README.md").note, /skip/i);
});
