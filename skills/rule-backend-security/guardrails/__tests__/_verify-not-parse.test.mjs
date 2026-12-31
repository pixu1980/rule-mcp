/** Red suite for security-verify-not-parse: the token is decoded and trusted without a signature check. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "security-verify-not-parse");
assert.ok(rule, "rule not found: security-verify-not-parse");
const check = (code, fileName = "src/auth/middleware.ts") => rule.check(code, { fileName });
test("security-verify-not-parse rejects the violating sample", () => {
  const report = check("const payload = decodeJwt(token);\nconst user = payload.sub;\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /verify|parse|decode|signature|token/i);
});
test("security-verify-not-parse accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("const payload = jwt.verify(token, process.env.JWT_SECRET);\nconst user = payload.sub;\n").pass, true);
  assert.match(check("const payload = decodeJwt(token);\nconst user = payload.sub;\n", "README.md").note, /skip/i);
});
