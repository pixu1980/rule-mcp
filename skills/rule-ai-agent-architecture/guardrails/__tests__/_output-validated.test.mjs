/** Red suite for ai-output-validated: model output is used without schema validation. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-agent-architecture")?.guardrails ?? []).find((entry) => entry.id === "ai-output-validated");
assert.ok(rule, "rule not found: ai-output-validated");
const check = (code, fileName = "src/ai/summary.ts") => rule.check(code, { fileName });
test("ai-output-validated rejects the violating sample", () => {
  const report = check("const output = await model.generate({ prompt });\nreturn output.answer;\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /output|validat|schema|parse/i);
});
test("ai-output-validated accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("const raw = await model.generate({ prompt });\nconst output = OutputSchema.parse(raw);\nreturn output.answer;\n").pass, true);
  assert.match(rule.check("const output = await model.generate({ prompt });\nreturn output.answer;\n", { fileName: "README.md" }).note, /skip/i);
});
