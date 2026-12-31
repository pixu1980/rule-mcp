/** Red suite for observability-behavior-versions: traces carry all four behavior versions. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-observability")?.guardrails ?? []).find((entry) => entry.id === "observability-behavior-versions");
assert.ok(rule, "rule not found: observability-behavior-versions");
const check = (code, fileName = "src/services/checkout.js") => rule.check(code, { fileName });
test("observability-behavior-versions rejects a trace record missing any behavior version", () => {
  for (const code of [
    'const span = tracer.startSpan("agent.run");\nspan.setAttribute("prompt.version", promptVersion);\n',
    "const trace = { model_version: modelVersion, prompt_version: promptVersion };\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /version/i);
  }
});
test("observability-behavior-versions accepts all four versions and skips non-code", () => {
  const good =
    'const span = tracer.startSpan("agent.run");\nspan.setAttribute("prompt.version", promptVersion);\nspan.setAttribute("model.version", modelVersion);\nspan.setAttribute("tool_schema.version", toolSchemaVersion);\nspan.setAttribute("index.version", indexVersion);\n';
  assert.equal(check(good).pass, true);
  assert.match(check('const span = tracer.startSpan("x");\n', "README.md").note, /skip/i);
});
