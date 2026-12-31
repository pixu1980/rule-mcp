/** Red suite for ai-prompt-points-not-pastes: Prompts point at paths instead of pasting files. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-prompting")?.guardrails ?? []).find((entry) => entry.id === "ai-prompt-points-not-pastes");
assert.ok(rule, "rule not found: ai-prompt-points-not-pastes");
const check = (code, fileName = "src/prompt/builder.ts") => rule.check(code, { fileName });
const BAD = 'const prompt = `Review this file:\n${readFileSync("src/app.ts", "utf8")}`;\n';
const GOOD = 'const prompt = "Read src/app.ts lines 1-80 with rule_tool_read, then review it.";\n';
test("ai-prompt-points-not-pastes rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /paste|path|range/i);
});
test("ai-prompt-points-not-pastes accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md" }).note, /skip/i);
});
