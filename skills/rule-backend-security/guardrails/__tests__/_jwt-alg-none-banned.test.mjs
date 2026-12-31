/** Red suite for jwt-alg-none-banned: the algorithms list permits none. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "jwt-alg-none-banned");
assert.ok(rule, "rule not found: jwt-alg-none-banned");
const check = (code, fileName = "src/auth/verify.ts") => rule.check(code, { fileName });
test("jwt-alg-none-banned rejects the violating sample", () => {
  const report = check('const payload = jwt.verify(token, secret, { algorithms: ["none", "HS256"] });\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /alg|none|algorithm/i);
});
test("jwt-alg-none-banned accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('const payload = jwt.verify(token, secret, { algorithms: ["RS256"] });\n').pass, true);
  assert.match(check('const payload = jwt.verify(token, secret, { algorithms: ["none", "HS256"] });\n', "README.md").note, /skip/i);
});
