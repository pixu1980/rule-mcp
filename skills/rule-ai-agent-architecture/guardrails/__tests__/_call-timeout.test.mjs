/** Red suite for ai-call-timeout: the model call has no timeout. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-agent-architecture")?.guardrails ?? []).find((entry) => entry.id === "ai-call-timeout");
assert.ok(rule, "rule not found: ai-call-timeout");
const check = (code, fileName = "src/ai/client.ts") => rule.check(code, { fileName });
test("ai-call-timeout rejects the violating sample", () => {
  const report = check("const response = await client.chat.completions.create({ model, messages });\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /timeout|call|abort/i);
});
test("ai-call-timeout accepts a clean sample and skips non-matching files", () => {
  assert.equal(check("const response = await client.chat.completions.create({ model, messages, timeout: 30_000 });\n").pass, true);
  assert.match(rule.check("const response = await client.chat.completions.create({ model, messages });\n", { fileName: "README.md" }).note, /skip/i);
});
