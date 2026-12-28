/** Red suite for eval-judge-calibrated: LLM judges are calibrated against human labels. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-evals")?.guardrails ?? []).find((entry) => entry.id === "eval-judge-calibrated");
assert.ok(rule, "rule not found: eval-judge-calibrated");
const check = (code, fileName = "src/evals/judge.ts") => rule.check(code, { fileName });
test("eval-judge-calibrated rejects the violating sample", () => {
  const report = check("const judge = { model: "gpt", prompt: "grade this reply", scale: ["Pass", "Fail"] };\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /calibrat|tpr|tnr|human label/i);
});
test("eval-judge-calibrated accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("const judge = { model: "gpt", calibration: { tpr: 0.92, tnr: 0.88 }, humanLabels: true, values: ["Pass", "Fail"] };\n").pass, true);
  assert.match(rule.check("const judge = { model: "gpt", prompt: "grade this reply", scale: ["Pass", "Fail"] };\n", { fileName: "README.md" }).note, /skip/i);
});
