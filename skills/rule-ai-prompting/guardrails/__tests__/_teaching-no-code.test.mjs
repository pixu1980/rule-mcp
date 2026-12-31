/** Red suite for ai-prompt-teaching-no-code: Learning mode teaches instead of writing the solution. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-prompting")?.guardrails ?? []).find((entry) => entry.id === "ai-prompt-teaching-no-code");
assert.ok(rule, "rule not found: ai-prompt-teaching-no-code");
const check = (code, fileName = "src/agent/tutor.ts") => rule.check(code, { fileName });
const BAD = 'const answer = { learningMode: true, response: "```ts\nexport function solve() { return 1; }\n```" };\n';
const GOOD = 'const answer = { learningMode: true, response: "Explain why this approach uses a queue; ask the learner for the next step." };\n';
test("ai-prompt-teaching-no-code rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /code|learning|teach|solution/i);
});
test("ai-prompt-teaching-no-code accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md" }).note, /skip/i);
});
