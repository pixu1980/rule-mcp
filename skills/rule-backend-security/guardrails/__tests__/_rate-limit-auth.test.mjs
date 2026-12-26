/** Red suite for security-rate-limit-auth: the login endpoint has no rate limiter. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "security-rate-limit-auth");
assert.ok(rule, "rule not found: security-rate-limit-auth");
const check = (code, fileName = "src/routes/auth.ts") => rule.check(code, { fileName });
test("security-rate-limit-auth rejects the violating sample", () => {
  const report = check('app.post("/api/login", loginHandler);\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /rate|limit|limiter|auth/i);
});
test("security-rate-limit-auth accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('app.post("/api/login", authRateLimiter, loginHandler);\n').pass, true);
  assert.match(check('app.post("/api/login", loginHandler);\n', "README.md").note, /skip/i);
});
