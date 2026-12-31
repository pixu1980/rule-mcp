/** Red suite for eval-binary-per-failure-mode: One judge scores one failure mode with binary output. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-evals")?.guardrails ?? []).find((entry) => entry.id === "eval-binary-per-failure-mode");
assert.ok(rule, "rule not found: eval-binary-per-failure-mode");
const check = (code, fileName = "src/evals/judge.ts") => rule.check(code, { fileName });
const BAD = 'const judge = { failureModes: ["tone", "accuracy"], scale: "1-5", score: true };\n';
const GOOD = 'const judge = { failureMode: "tone", values: ["Pass", "Fail"] };\n';
test("eval-binary-per-failure-mode rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /binary|scale|failure mode/i);
});
test("eval-binary-per-failure-mode accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md" }).note, /skip/i);
});
