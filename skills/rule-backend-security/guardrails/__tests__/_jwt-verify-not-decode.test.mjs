/** Red suite for jwt-verify-not-decode: jwt.decode is used instead of jwt.verify. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "jwt-verify-not-decode");
assert.ok(rule, "rule not found: jwt-verify-not-decode");
const check = (code, fileName = "src/auth/verify.ts") => rule.check(code, { fileName });
test("jwt-verify-not-decode rejects the violating sample", () => {
  const report = check("const payload = jwt.decode(token);\nif (payload) next();\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /jwt|decode|verify|signature/i);
});
test("jwt-verify-not-decode accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('const payload = jwt.verify(token, publicKey, { algorithms: ["RS256"] });\n').pass, true);
  assert.match(check("const payload = jwt.decode(token);\nif (payload) next();\n", "README.md").note, /skip/i);
});
