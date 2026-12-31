/** Red suite for ai-tool-schema: the tool is declared without an input schema. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-agent-architecture")?.guardrails ?? []).find((entry) => entry.id === "ai-tool-schema");
assert.ok(rule, "rule not found: ai-tool-schema");
const check = (code, fileName = "src/ai/tools.ts") => rule.check(code, { fileName });
test("ai-tool-schema rejects the violating sample", () => {
  const report = check('const tools = [{ name: "search", description: "Search docs", execute: search }];\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /tool|schema|parameters/i);
});
test("ai-tool-schema accepts a clean sample and skips non-matching files", () => {
  assert.equal(
    check('const tools = [{ name: "search", description: "Search docs", inputSchema: { type: "object", properties: { q: { type: "string" } } }, execute: search }];\n').pass,
    true,
  );
  assert.match(rule.check('const tools = [{ name: "search", description: "Search docs", execute: search }];\n', { fileName: "README.md" }).note, /skip/i);
});
