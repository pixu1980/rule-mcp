/** Red suite for no-dynamic-code-execution: eval runs user input as code. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-security")?.guardrails ?? []).find((entry) => entry.id === "no-dynamic-code-execution");
assert.ok(rule, "rule not found: no-dynamic-code-execution");
const check = (code, fileName = "src/routes/calc.ts") => rule.check(code, { fileName });
test("no-dynamic-code-execution rejects the violating sample", () => {
  const report = check("const value = eval(req.body.expression);\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /eval|Function|dynamic|injection|code/i);
});
test("no-dynamic-code-execution accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("const handlers = { add, subtract };\nconst value = handlers[req.body.op]?.(req.body.a, req.body.b);\n").pass, true);
  assert.match(check("const value = eval(req.body.expression);\n", "README.md").note, /skip/i);
});
