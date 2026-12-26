/** Red suite for cookie-security-flags: the auth cookie omits HttpOnly, Secure and SameSite. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "cookie-security-flags");
assert.ok(rule, "rule not found: cookie-security-flags");
const check = (code, fileName = "src/auth/session.ts") => rule.check(code, { fileName });
test("cookie-security-flags rejects the violating sample", () => {
  const report = check('res.cookie("sid", token, { maxAge: 3600000 });\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /cookie|httpOnly|secure|sameSite|flag/i);
});
test("cookie-security-flags accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('res.cookie("sid", token, { httpOnly: true, secure: true, sameSite: "strict", maxAge: 3600000 });\n').pass, true);
  assert.match(check('res.cookie("sid", token, { maxAge: 3600000 });\n', "README.md").note, /skip/i);
});
