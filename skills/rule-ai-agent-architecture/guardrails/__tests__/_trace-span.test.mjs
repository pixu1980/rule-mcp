/** Red suite for ai-trace-span: the generation emits no trace span. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-agent-architecture")?.guardrails ?? []).find((entry) => entry.id === "ai-trace-span");
assert.ok(rule, "rule not found: ai-trace-span");
const check = (code, fileName = "src/ai/summary.ts") => rule.check(code, { fileName });
test("ai-trace-span rejects the violating sample", () => {
  const report = check("const response = await model.generate({ prompt });\nreturn response.text;\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /span|trace|telemetry|generation/i);
});
test("ai-trace-span accepts a clean sample and skips non-matching files", () => {
  assert.equal(
    check('return tracer.startActiveSpan("ai.generate", async (span) => {\n  const response = await model.generate({ prompt });\n  span.end();\n  return response.text;\n});\n')
      .pass,
    true,
  );
  assert.match(rule.check("const response = await model.generate({ prompt });\nreturn response.text;\n", { fileName: "README.md" }).note, /skip/i);
});
