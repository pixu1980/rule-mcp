/** Red suite for agent-loop-has-exit: the agent loop has no exit condition or iteration cap. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-agent-architecture")?.guardrails ?? []).find((entry) => entry.id === "agent-loop-has-exit");
assert.ok(rule, "rule not found: agent-loop-has-exit");
const check = (code, fileName = "src/ai/loop.ts") => rule.check(code, { fileName });
test("agent-loop-has-exit rejects the violating sample", () => {
  const report = check("while (true) {\n  const step = await model.generate({ messages });\n  messages.push(step);\n}\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /loop|exit|iteration|cap|termination/i);
});
test("agent-loop-has-exit accepts a clean sample and skips non-matching files", () => {
  assert.equal(
    check("for (let i = 0; i < maxSteps; i += 1) {\n  const step = await model.generate({ messages });\n  if (step.done) break;\n  messages.push(step);\n}\n").pass,
    true,
  );
  assert.match(rule.check("while (true) {\n  const step = await model.generate({ messages });\n  messages.push(step);\n}\n", { fileName: "README.md" }).note, /skip/i);
});
