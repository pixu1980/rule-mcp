/** Red suite for eval-error-analysis-first: Eval suite is built on error analysis before judges. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-evals")?.guardrails ?? []).find((entry) => entry.id === "eval-error-analysis-first");
assert.ok(rule, "rule not found: eval-error-analysis-first");
const check = (code, fileName = "src/evals/suite.ts") => rule.check(code, { fileName });
test("eval-error-analysis-first rejects the violating sample", () => {
  const report = check("const evalSuite = { name: "support", judge: "gpt", passRate: 0.8 };\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /trace|error analysis|failure mode/i);
});
test("eval-error-analysis-first accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("const evalSuite = { name: "support", errorAnalysis: "reviewed 20 traces", failureModes: ["tone"], judge: "gpt" };\n").pass, true);
  assert.match(rule.check("const evalSuite = { name: "support", judge: "gpt", passRate: 0.8 };\n", { fileName: "README.md" }).note, /skip/i);
});
