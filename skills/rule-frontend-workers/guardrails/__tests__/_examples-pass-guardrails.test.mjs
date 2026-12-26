/** Red suite for workers-examples-pass-guardrails: shipped examples pass the catalog rules. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-workers")?.guardrails ?? []).find((entry) => entry.id === "workers-examples-pass-guardrails");
assert.ok(rule, "rule not found: workers-examples-pass-guardrails");

const fileName = "skills/rule-frontend-workers/examples/src/workers/_worker-pool.js";
const check = (code, extra = {}) => rule.check(code, { fileName, fileList: [fileName], ...extra });

test("workers-examples-pass-guardrails rejects shipped example code failing JSDoc or blank-line rules", () => {
  for (const code of [
    "export function createPool(size) {\n  return { size };\n}\n",
    "/** Watch a worker. */\nexport function watch() {\n  const x = 1;\n  if (x) {\n    return null;\n  }\n  return x;\n}\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /JSDoc|blank|guardrail/i);
  }
});

test("workers-examples-pass-guardrails accepts clean examples and skips other files", () => {
  assert.equal(check("/** Create a worker pool. */\nexport function createPool(size) {\n  return { size };\n}\n").pass, true);
  assert.match(rule.check("export function x() {}\n", { fileName: "src/index.js" }).note, /skip/i);
});
