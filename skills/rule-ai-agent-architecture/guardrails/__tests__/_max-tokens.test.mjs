/** Red suite for ai-max-tokens: the generation has no max_tokens cap. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-agent-architecture")?.guardrails ?? []).find((entry) => entry.id === "ai-max-tokens");
assert.ok(rule, "rule not found: ai-max-tokens");
const check = (code, fileName = "src/ai/client.ts") => rule.check(code, { fileName });
test("ai-max-tokens rejects the violating sample", () => {
  const report = check("const response = await client.chat.completions.create({ model, messages, timeout: 30_000 });\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /token|max|output cap/i);
});
test("ai-max-tokens accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("const response = await client.chat.completions.create({ model, messages, timeout: 30_000, max_tokens: 512 });\n").pass, true);
  assert.match(rule.check("const response = await client.chat.completions.create({ model, messages, timeout: 30_000 });\n", { fileName: "README.md" }).note, /skip/i);
});
