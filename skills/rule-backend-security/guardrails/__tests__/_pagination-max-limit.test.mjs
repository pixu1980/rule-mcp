/** Red suite for pagination-max-limit: the pagination limit has no maximum. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "pagination-max-limit");
assert.ok(rule, "rule not found: pagination-max-limit");
const check = (code, fileName = "src/routes/list.ts") => rule.check(code, { fileName });
test("pagination-max-limit rejects the violating sample", () => {
  const report = check("const limit = Number(req.query.limit);\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /pagination|limit|max|page/i);
});
test("pagination-max-limit accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("const limit = Math.min(Number(req.query.limit) || 20, 100);\n").pass, true);
  assert.match(check("const limit = Number(req.query.limit);\n", "README.md").note, /skip/i);
});
