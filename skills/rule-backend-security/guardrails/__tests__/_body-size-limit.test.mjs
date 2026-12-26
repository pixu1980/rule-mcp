/** Red suite for body-size-limit: express.json has no size limit. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "body-size-limit");
assert.ok(rule, "rule not found: body-size-limit");
const check = (code, fileName = "src/app.ts") => rule.check(code, { fileName });
test("body-size-limit rejects the violating sample", () => {
  const report = check("app.use(express.json());\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /body|limit|size|parser/i);
});
test("body-size-limit accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('app.use(express.json({ limit: "1mb" }));\n').pass, true);
  assert.match(check("app.use(express.json());\n", "README.md").note, /skip/i);
});
