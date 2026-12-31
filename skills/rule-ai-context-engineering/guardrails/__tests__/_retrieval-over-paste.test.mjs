/** Red suite for context-retrieval-over-paste: the whole file is pasted instead of a path and range. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-context-engineering")?.guardrails ?? []).find((entry) => entry.id === "context-retrieval-over-paste");
assert.ok(rule, "rule not found: context-retrieval-over-paste");
const check = (code, fileName = "src/agent/prompt.ts") => rule.check(code, { fileName });
test("context-retrieval-over-paste rejects the violating sample", () => {
  const report = check('const prompt = `File:\\n${readFileSync("src/app.ts", "utf8")}`;\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /paste|retriev|path|range|file/i);
});
test("context-retrieval-over-paste accepts a clean sample and skips non-matching files", () => {
  assert.equal(check('const prompt = "Read src/app.ts lines 10-40 with rule_tool_read before editing.";\n').pass, true);
  assert.match(rule.check('const prompt = `File:\\n${readFileSync("src/app.ts", "utf8")}`;\n', { fileName: "README.md" }).note, /skip/i);
});
