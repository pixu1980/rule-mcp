/** Red suite for agent-loop-before-graph: a graph is introduced with no measured loop failure. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-ai-agent-architecture")?.guardrails ?? []).find((entry) => entry.id === "agent-loop-before-graph");
assert.ok(rule, "rule not found: agent-loop-before-graph");
const check = (code, fileName = "src/ai/graph.ts") => rule.check(code, { fileName });
test("agent-loop-before-graph rejects the violating sample", () => {
  const report = check('const graph = new StateGraph();\ngraph.addNode("planner", planner).addEdge("planner", "worker");\n');
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /graph|orchestrat|measure|loop|baseline/i);
});
test("agent-loop-before-graph accepts a clean sample and skips non-matching files", () => {
  assert.equal(
    check(
      '// Loop baseline failed: 30% of tasks exceeded the step cap; graph justified by measurement.\nconst graph = new StateGraph();\ngraph.addNode("planner", planner).addEdge("planner", "worker");\n',
    ).pass,
    true,
  );
  assert.match(rule.check('const graph = new StateGraph();\ngraph.addNode("planner", planner).addEdge("planner", "worker");\n', { fileName: "README.md" }).note, /skip/i);
});
