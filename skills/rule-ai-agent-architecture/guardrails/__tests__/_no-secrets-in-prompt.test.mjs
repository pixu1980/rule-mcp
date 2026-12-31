/** Red suite for ai-no-secrets-in-prompt: an API key from process.env is interpolated into the prompt. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-agent-architecture")?.guardrails ?? []).find((entry) => entry.id === "ai-no-secrets-in-prompt");
assert.ok(rule, "rule not found: ai-no-secrets-in-prompt");
const check = (code, fileName = "src/ai/prompt.ts") => rule.check(code, { fileName });
test("ai-no-secrets-in-prompt rejects the violating sample", () => {
  const report = check("const prompt = `Use this key: ${process.env.OPENAI_API_KEY}`;\nawait model.generate({ prompt });\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /secret|prompt|key|token/i);
});
test("ai-no-secrets-in-prompt accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('const prompt = "Summarize the document.";\nawait model.generate({ prompt });\n').pass, true);
  assert.match(rule.check("const prompt = `Use this key: ${process.env.OPENAI_API_KEY}`;\nawait model.generate({ prompt });\n", { fileName: "README.md" }).note, /skip/i);
});
