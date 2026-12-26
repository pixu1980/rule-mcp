/** Red suite for security-session-revoked: logout clears the cookie and leaves the session record. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "security-session-revoked");
assert.ok(rule, "rule not found: security-session-revoked");
const check = (code, fileName = "src/auth/logout.ts") => rule.check(code, { fileName });
test("security-session-revoked rejects the violating sample", () => {
  const report = check('async function logout(req, res) {\n  res.clearCookie("sid");\n}\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /session|revoke|logout|cookie|destroy/i);
});
test("security-session-revoked accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('async function logout(req, res, sessionStore) {\n  await sessionStore.destroy(req.sessionId);\n  res.clearCookie("sid");\n}\n').pass, true);
  assert.match(check('async function logout(req, res) {\n  res.clearCookie("sid");\n}\n', "README.md").note, /skip/i);
});
